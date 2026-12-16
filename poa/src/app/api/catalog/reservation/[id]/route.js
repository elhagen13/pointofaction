import { MongoClient, ObjectId } from "mongodb";

// MongoDB connection string - replace with your actual connection string
const MONGODB_URI = process.env.MONGO_URI;
const DATABASE_NAME = process.env.DATABASE_NAME;
const COLLECTION_NAME = "reservations";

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

export async function GET(request, { params }) {
  try {
    const { db } = await connectToDatabase();
    const collection = db.collection(COLLECTION_NAME);
    const { id } = await params;

    // Validate ObjectId format
    if (!ObjectId.isValid(id)) {
      return Response.json(
        {
          success: false,
          error: "Invalid item ID format",
        },
        { status: 400 },
      );
    }

    const items = await collection
      .aggregate([
        {
          $match: { _id: new ObjectId(id) },
        },
        {
          $addFields: {
            items: {
              $map: {
                input: "$items",
                as: "item",
                in: {
                  $mergeObjects: [
                    "$$item",
                    {
                      itemIdObj: { $toObjectId: "$$item.itemId" },
                    },
                  ],
                },
              },
            },
          },
        },
        {
          $lookup: {
            from: "inventory",
            localField: "items.itemIdObj",
            foreignField: "_id",
            as: "itemDetails",
          },
        },
        {
          $addFields: {
            itemDetails: {
              $map: {
                input: "$itemDetails",
                as: "detail",
                in: {
                  $mergeObjects: [
                    "$$detail",
                    {
                      boxIdObj: {
                        $cond: {
                          if: { $ne: ["$$detail.boxId", null] },
                          then: { $toObjectId: "$$detail.boxId" },
                          else: null,
                        },
                      },
                      brandIdObj: {
                        $cond: {
                          if: { $ne: ["$$detail.brandId", null] },
                          then: { $toObjectId: "$$detail.brandId" },
                          else: null,
                        },
                      },
                      sizeIdObj: {
                        $cond: {
                          if: { $ne: ["$$detail.sizeId", null] },
                          then: { $toObjectId: "$$detail.sizeId" },
                          else: null,
                        },
                      },
                      descriptionIdObj: {
                        $cond: {
                          if: { $ne: ["$$detail.descriptionId", null] },
                          then: { $toObjectId: "$$detail.descriptionId" },
                          else: null,
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
        },
        {
          $lookup: {
            from: "boxes",
            localField: "itemDetails.boxIdObj",
            foreignField: "_id",
            as: "boxDetails",
          },
        },
        {
          $lookup: {
            from: "brands",
            localField: "itemDetails.brandIdObj",
            foreignField: "_id",
            as: "brandDetails",
          },
        },
        {
          $lookup: {
            from: "sizes",
            localField: "itemDetails.sizeIdObj",
            foreignField: "_id",
            as: "sizeDetails",
          },
        },
        {
          $lookup: {
            from: "descriptions",
            localField: "itemDetails.descriptionIdObj",
            foreignField: "_id",
            as: "descriptionDetails",
          },
        },
        {
          $addFields: {
            items: {
              $map: {
                input: "$items",
                as: "item",
                in: {
                  $mergeObjects: [
                    "$$item",
                    {
                      currentItemData: {
                        $let: {
                          vars: {
                            matchedDetail: {
                              $arrayElemAt: [
                                {
                                  $filter: {
                                    input: "$itemDetails",
                                    cond: {
                                      $eq: ["$$this._id", "$$item.itemIdObj"],
                                    },
                                  },
                                },
                                0,
                              ],
                            },
                          },
                          in: {
                            $mergeObjects: [
                              "$$matchedDetail",
                              {
                                boxData: {
                                  $arrayElemAt: [
                                    {
                                      $filter: {
                                        input: "$boxDetails",
                                        cond: {
                                          $eq: [
                                            "$$this._id",
                                            "$$matchedDetail.boxIdObj",
                                          ],
                                        },
                                      },
                                    },
                                    0,
                                  ],
                                },
                                brandData: {
                                  $arrayElemAt: [
                                    {
                                      $filter: {
                                        input: "$brandDetails",
                                        cond: {
                                          $eq: [
                                            "$$this._id",
                                            "$$matchedDetail.brandIdObj",
                                          ],
                                        },
                                      },
                                    },
                                    0,
                                  ],
                                },
                                sizeData: {
                                  $arrayElemAt: [
                                    {
                                      $filter: {
                                        input: "$sizeDetails",
                                        cond: {
                                          $eq: [
                                            "$$this._id",
                                            "$$matchedDetail.sizeIdObj",
                                          ],
                                        },
                                      },
                                    },
                                    0,
                                  ],
                                },
                                descriptionData: {
                                  $arrayElemAt: [
                                    {
                                      $filter: {
                                        input: "$descriptionDetails",
                                        cond: {
                                          $eq: [
                                            "$$this._id",
                                            "$$matchedDetail.descriptionIdObj",
                                          ],
                                        },
                                      },
                                    },
                                    0,
                                  ],
                                },
                              },
                            ],
                          },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
        },
        {
          $project: {
            boxDetails: 0,
            itemDetails: 0,
            brandDetails: 0,
            sizeDetails: 0,
            descriptionDetails: 0,
            boxIdObj: 0, // Clean up temporary field
            "items.itemIdObj": 0,
            "items.currentItemData.boxIdObj": 0,
            "items.currentItemData.brandIdObj": 0,
            "items.currentItemData.sizeIdObj": 0,
            "items.currentItemData.descriptionIdObj": 0,
          },
        },
      ])
      .toArray();

    return Response.json({
      success: true,
      data: items,
    });
  } catch (error) {
    console.error("GET error:", error);
    return Response.json(
      {
        success: false,
        error: "Failed to fetch items",
        details: error.message,
      },
      { status: 500 },
    );
  }
}

export async function PATCH(request, { params }) {
  try {
    const { db } = await connectToDatabase();
    const collection = db.collection(COLLECTION_NAME);
    const { id } = await params;
    const { reservationDetails, status, soIn, orderTitle } =
      await request.json();

    // Validate ObjectId format
    if (!ObjectId.isValid(id)) {
      return Response.json(
        { success: false, error: "Invalid reservation ID format" },
        { status: 400 },
      );
    }

    if (status || soIn || orderTitle) {
      const updateExisting = await collection.updateOne(
        {
          _id: new ObjectId(id),
        },
        {
          $set: {
            ...(status && { status: status }),
            ...(soIn && { soIn: soIn }),
            ...(orderTitle && { orderTitle: orderTitle }),
          },
        },
      );
    }

    // Process each reservation detail
    if (reservationDetails) {
      for (const detail of reservationDetails) {
        const { itemId, newReserved } = detail;

        // Try to update existing item first
        const updateExisting = await collection.updateOne(
          {
            _id: new ObjectId(id),
            "items.itemId": itemId,
          },
          {
            $set: {
              "items.$.quantReserved": newReserved,
            },
          },
        );

        // If no existing item was updated, push new item
        if (updateExisting.matchedCount === 0) {
          await collection.updateOne(
            { _id: new ObjectId(id) },
            {
              $push: {
                items: {
                  itemId: itemId,
                  quantReserved: newReserved,
                },
              },
            },
          );
        }
      }
    }

    return Response.json({
      success: true,
      message: "Reservation updated successfully",
    });
  } catch (error) {
    console.error("PATCH error:", error);
    return Response.json(
      {
        success: false,
        error: "Failed to update reservation",
        details: error.message,
      },
      { status: 500 },
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const { db } = await connectToDatabase();
    const collection = db.collection(COLLECTION_NAME);
    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return Response.json(
        { success: false, error: "Invalid reservation ID format" },
        { status: 400 },
      );
    }

    const reservation = await collection.findOne({ _id: new ObjectId(id) });

    if (!reservation) {
      return Response.json(
        { success: false, error: "Reservation not found" },
        { status: 404 },
      );
    }

    for (const item of reservation.items) {
      const response = await db.collection("inventory").updateOne(
        { _id: new ObjectId(item.itemId) },
        {
          $inc: {
            quantity: item.pulled || 0,
            reserved: -1 * (item.quantReserved - item.pulled),
          },
        },
      );
      if (response.matchedCount === 0) {
        throw new Error("Item failed to return");
      }
    }

    const deleteResponse = await collection.deleteOne({
      _id: new ObjectId(id),
    });

    console.log(deleteResponse);

    return Response.json({
      success: true,
      message: "Reservation updated successfully",
    });
  } catch (error) {
    console.error("DELETE error:", error);
    return Response.json(
      {
        success: false,
        error: "Failed to update reservation",
        details: error.message,
      },
      { status: 500 },
    );
  }
}
