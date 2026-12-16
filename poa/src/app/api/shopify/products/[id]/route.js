import { MongoClient, ObjectId } from "mongodb";

// MongoDB connection string
const MONGODB_URI = process.env.CATALOG_URI;
const DATABASE_NAME = "Development";
const COLLECTION_NAME = "products";

// Add your actual Shopify storefront domains here.
const ALLOWED_ORIGINS = [
  "https://pointofaction.com",
  "https://0xk9cu-sz.myshopify.com",
  "https://point-of-action-ykrpsk9r.myshopify.com",
  "http://127.0.0.1:9292",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:9292",
  "http://localhost:9292",
];

let cachedClient = null;
let cachedDb = null;

async function connectToDatabase() {
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb };
  }

  try {
    const client = new MongoClient(MONGODB_URI);
    await client.connect();

    const db = client.db(DATABASE_NAME);

    cachedClient = client;
    cachedDb = db;

    return { client, db };
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error);
    throw error;
  }
}

// Generate CORS headers
function getCorsHeaders(request) {
  const origin = request.headers.get("origin");
  const allowedOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : null;

  const headers = {
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };

  if (allowedOrigin) {
    headers["Access-Control-Allow-Origin"] = allowedOrigin;
  }

  return headers;
}

// Handle browser preflight requests
export async function OPTIONS(request) {
  const headers = getCorsHeaders(request);

  return new Response(null, {
    status: 204,
    headers,
  });
}

// GET single product by ID
export async function GET(request, { params }) {
  const headers = getCorsHeaders(request);
  try {
    // Check whether the request origin is allowed
    const origin = request.headers.get("origin");

    if (origin !== null && !ALLOWED_ORIGINS.includes(origin)) {
      return Response.json(
        {
          success: false,
          error: "Origin not allowed",
        },
        {
          status: 403,
          headers,
        },
      );
    }

    const { db } = await connectToDatabase();
    const collection = db.collection(COLLECTION_NAME);

    // Next.js App Router params
    const { id } = await params;

    // Find the product
    const product = await collection
      .aggregate([
        {
          $match: {
            shopifyID: { $regex: id },
          },
        },
        {
          $addFields: {
            templateObjectId: {
              $convert: {
                input: "$templateId",
                to: "objectId",
                onError: "$templateId", // keep the original if it can't convert
                onNull: null,
              },
            },
          },
        },
        {
          $lookup: {
            from: "print_templates",
            localField: "templateObjectId",
            foreignField: "_id",
            as: "templateInfo",
          },
        },
        {
          $project: { templateObjectId: 0 }, // drop the helper field from the output
        },
      ])
      .toArray();

    console.log(product);

    if (!product) {
      return Response.json(
        {
          success: false,
          error: "Product not found",
        },
        {
          status: 404,
          headers,
        },
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        data: product[0],
      }),
      {
        status: 200,
        headers: {
          ...headers,
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "http://127.0.0.1:9292",
        },
      },
    );
  } catch (error) {
    console.error("GET error:", error);

    return Response.json(
      {
        success: false,
        error: "Failed to fetch product",
        details: error.message,
      },
      {
        status: 500,
        headers,
      },
    );
  }
}
