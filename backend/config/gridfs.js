import { GridFSBucket, MongoClient } from "mongodb";

let client;
let bucket;

const connectGridFs = async () => {
    if (bucket) return bucket;

    client = new MongoClient(process.env.DATABASE_URL);
    await client.connect();
    bucket = new GridFSBucket(client.db(), { bucketName: "bookCovers" });
    console.log("GridFS connected successfully");
    return bucket;
};

const getGridFsBucket = () => {
    if (!bucket) throw new Error("GridFS has not been initialized");
    return bucket;
};

const disconnectGridFs = async () => {
    if (!client) return;
    await client.close();
    client = undefined;
    bucket = undefined;
};

export { connectGridFs, disconnectGridFs, getGridFsBucket };
