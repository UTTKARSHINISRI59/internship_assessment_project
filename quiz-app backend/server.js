const dotenv=require("dotenv");
dotenv.config(); // must run before other requires, so process.env is ready when their code loads

const express=require("express");
const cors=require("cors");
const connectDB=require("./config/db");
const quizRoutes=require("./routes/quizRoutes");

const app=express();

connectDB();

app.use(cors());//kuch hi log access kr paayenge due to this(allowing to resoures to some specific only)(brower safety bhi rhti h)
app.use(express.json());

app.get("/",(req,res)=>{
    res.send("quiz generator api is running");
})

app.use("/api",quizRoutes);

const PORT=process.env.PORT||5001;
app.listen(PORT,()=>{
    console.log(`server is running at http://localhost: ${PORT}`)
});

