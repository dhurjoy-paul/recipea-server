const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.ltdgsjh.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // await client.connect();

    // MongoDB Collections
    const recipeCollection = client.db('recipeDB').collection('recipes')
    const userCollection = client.db('recipeDB').collection('users')
    // -=-=-=-=-=-=-=-=-=-=-=-=-=-=-

    app.get('/recipes', async (req, res) => {
      const uid = req.query.userId;
      const query = uid ? { userId: uid } : {};
      const result = await recipeCollection.find(query).toArray();
      res.send(result);
    })

    app.get('/recipes/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await recipeCollection.findOne(query)
      res.send(result);
    })

    app.post('/recipes', async (req, res) => {
      const newRecipe = req.body;
      console.log(newRecipe);
      const result = await recipeCollection.insertOne(newRecipe);
      res.send(result);
    })

    app.put('/recipes/:id', async (req, res) => {
      const id = req.params.id;
      const filter = { _id: new ObjectId(id) };
      const options = { upsert: true };
      const updatedRecipe = req.body;
      const updateDoc = {
        $set: { ...updatedRecipe }
      };
      const result = await recipeCollection.updateOne(filter, updateDoc, options);
      res.send(result);
    })

    app.patch('/recipes/:id/like', async (req, res) => {
      const { userId } = req.body;
      const recipeId = req.params.id;
      const recipe = await recipeCollection.findOne({ _id: new ObjectId(recipeId) });

      if (recipe.userId === userId) return res.status(403).send({ message: "You can't like your own recipe." })

      const filter = { _id: new ObjectId(recipeId) };
      const updateDoc = { $inc: { likeCount: 1 } };
      const result = await recipeCollection.updateOne(filter, updateDoc);
      res.send(result);
    });

    app.delete('/recipes/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await recipeCollection.deleteOne(query)
      res.send(result);
    })
    // -=-=-=-=-=-=-=-=-=-=-=-=-=-=-

    // top-recipes system
    app.get('/top-recipes', async (req, res) => {
      const topRecipes = await recipeCollection.find().sort({ likeCount: -1 }).limit(6).toArray();
      res.send(topRecipes);
    });
    // -=-=-=-=-=-=-=-=-=-=-=-=-=-=-

    // user related APIs
    app.get('/users', async (req, res) => {
      const result = await userCollection.find().toArray();
      res.send(result);
    })

    app.post('/users', async (req, res) => {
      const userInfo = req.body;
      const result = await userCollection.insertOne(userInfo);
      res.send(result);
    })

    app.patch('/users', async (req, res) => {
      const { email, lastSignInTime } = req.body;
      const filter = { email: email };
      const updateDoc = { $set: { lastSignInTime: lastSignInTime } };
      const result = await userCollection.updateOne(filter, updateDoc);
      res.send(result);
    })
    // -=-=-=-=-=-=-=-=-=-=-=-=-=-=-

    // await client.db("admin").command({ ping: 1 });
    // console.log("Pinged your deployment. Connected to MongoDB!");
  } catch (err) {
    console.error("❌ MongoDB connection failed:", err);
  } finally {
    // await client.close();
  }
}
run().catch(console.dir);

// -=-=-=-=-=-=-=-=-=-=-=-=-=-=-
app.get('/', (req, res) => { res.send('Recipea Server is cooking') });
app.listen(port, () => console.log(`Recipea Server is running on port ${port}`))
// -=-=-=-=-=-=-=-=-=-=-=-=-=-=-