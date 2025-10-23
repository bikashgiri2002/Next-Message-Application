import mongoose from "mongoose";

type ConnectionObject = {
    isConnected? : number
}

const connection : ConnectionObject = {}

const dbConnect = async () : Promise<void> => {
    if(connection.isConnected){
        console.log("Already connected to the database")
        return;
    }
    try {
        const db = await mongoose.connect(process.env.MONGO_URI || "");
        connection.isConnected = db.connections[0].readyState;
        console.log("Connected to the database")
        
    } catch (error) {
        console.log("Error connecting to the database")
        console.log(error)
        process.exit(1);
    }
}

export default dbConnect;