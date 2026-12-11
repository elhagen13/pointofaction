import AddItem from "@/app/admin/companyInventory/AddItem";
import { MongoClient, ObjectId } from "mongodb";

const MONGODB_URI = process.env.MONGO_URI;
const DATABASE_NAME = process.env.DATABASE_NAME;
const COLLECTION_NAME = "gallery";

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

// GET single company by ID
export async function GET(request, { params }) {
  try {
    const { db } = await connectToDatabase();
    const collection = db.collection(COLLECTION_NAME);
    const { id } = params;

    // Validate ObjectId format
    if (!ObjectId.isValid(id)) {
      return Response.json(
        {
          success: false,
          error: "Invalid company ID format",
        },
        { status: 400 }
      );
    }

    // Find the company
    const company = await collection.findOne({ _id: new ObjectId(id) });

    if (!company) {
      return Response.json(
        {
          success: false,
          error: "Company not found",
        },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      data: company,
    });
  } catch (error) {
    console.error("GET error:", error);
    return Response.json(
      {
        success: false,
        error: "Failed to fetch company",
        details: error.message,
      },
      { status: 500 }
    );
  }
}


export async function PATCH(request, { params }) {
  try {
    const { db } = await connectToDatabase();
    const collection = db.collection("g_items");
    const companies = db.collection("g_companies");

    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return Response.json(
        { success: false, error: "Invalid item ID format" },
        { status: 400 }
      );
    }

    const body = await request.json();
    if (!body) {
      return Response.json(
        { success: false, error: "Missing request body" },
        { status: 400 }
      );
    }

    let companyId = body.companyId || null;

    // If no companyId, create new company first
    if (!companyId) {
      if (!body.company || !body.company.trim()) {
        return Response.json(
          {
            success: false,
            error: "Company name is required when creating a new company.",
          },
          { status: 400 }
        );
      }

      const insertResult = await companies.insertOne({
        company: body.company.trim(),
      });

      companyId = insertResult.insertedId;
    }

    // Perform update
    const updateResult = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      {
        $set: {
          companyId: new ObjectId(companyId),
          image: body.image?.trim() || "",
          type: body.type?.trim() || "",
          ...body.patchType && {patchType: body.patchType}
        },
      },
      { returnDocument: "after" }
    );

    console.log("updateResult:", updateResult);

    if (!updateResult) {
      return Response.json(
        {
          success: false,
          error: "Item not found (invalid ID or document missing)",
        },
        { status: 404 }
      );
    }
    return Response.json(
      { success: true, data: updateResult.value },
      { status: 200 }
    );
  } catch (err) {
    console.error("PATCH Error:", err);

    return Response.json(
      { success: false, error: "Server error" },
      { status: 500 }
    );
  }
}

// DELETE company by ID
export async function DELETE(request, { params }) {
  try {
    const { db } = await connectToDatabase();
    const collection = db.collection("g_items");
    const { id } = await params;

    // Validate ObjectId format
    if (!ObjectId.isValid(id)) {
      return Response.json(
        {
          success: false,
          error: "Invalid id format",
        },
        { status: 400 }
      );
    }

    // Check if item exists before deleting
    const existingGalleryItem = await collection.findOne({
      _id: new ObjectId(id),
    });
    if (!existingGalleryItem) {
      return Response.json(
        {
          success: false,
          error: "Item not found",
        },
        { status: 404 }
      );
    }

    // Delete the document
    const result = await collection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return Response.json(
        {
          success: false,
          error: "Failed to delete company",
        },
        { status: 500 }
      );
    }

    return Response.json({
      success: true,
      message: "Item deleted successfully",
      data: existingGalleryItem,
    });
  } catch (error) {
    console.error("DELETE error:", error);
    return Response.json(
      {
        success: false,
        error: "Failed to delete gallery item",
        details: error.message,
      },
      { status: 500 }
    );
  }
}
