const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const port = 8000;
const app = express();

app.use(express.json());
app.use(express.static('public'));

async function getDbCollection(dbAddress, dbName, collectionName) {
    const client = new MongoClient(dbAddress);
    await client.connect();
    const db = client.db(dbName);
    return db.collection(collectionName);
}

app.get('/movies', async function (req, res) {
    const collection = await getDbCollection('mongodb://127.0.0.1', 'movies_app', 'movies');
    const data = await collection.find({}).toArray();
    res.send(data);
});

app.get('/movies/:id', async function (req, res) {
    const collection = await getDbCollection('mongodb://127.0.0.1', 'movies_app', 'movies');
    const data = await collection.findOne({ '_id': new ObjectId(req.params.id) });
    res.send(data);
});

app.get('/favorites', async function (req, res) {
    const collection = await getDbCollection('mongodb://127.0.0.1', 'movies_app', 'movies');
    const data = await collection.find({ 'is_favorite': true }).toArray();
    res.send(data);
});

app.get('/unseen', async function (req, res) {
    const collection = await getDbCollection('mongodb://127.0.0.1', 'movies_app', 'movies');
    const data = await collection.find({ 'is_seen': false }).toArray();
    res.send(data);
});

app.post('/movies', async function (req, res) {
    const collection = await getDbCollection('mongodb://127.0.0.1', 'movies_app', 'movies');
    const task = { ...req.body, is_favorite: false, is_seen: false };
    await collection.insertOne(task);
    res.status(201).send(task);
});

app.delete('/movies/:id', async function (req, res) {
    const collection = await getDbCollection('mongodb://127.0.0.1', 'movies_app', 'movies');
    await collection.deleteOne({ '_id': new ObjectId(req.params.id) });
    res.status(204).send({});
});

app.patch('/movies/:id', async function (req, res) {
    const collection = await getDbCollection('mongodb://127.0.0.1', 'movies_app', 'movies');
    await collection.updateOne({ '_id': new ObjectId(req.params.id) },
        { '$set': req.body });
    res.send({});
});

app.listen(port, function () {
    console.log('Start');
});
