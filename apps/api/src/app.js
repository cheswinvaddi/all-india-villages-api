const express = require("express");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
const app = express();

app.use(express.json());

app.get("/",(req,res)=>{
 res.send("Village API Running");
});

app.get("/states", async(req,res)=>{
 const states = await prisma.state.findMany();
 res.json(states);
});

aapp.get("/seedvillage", async(req,res)=>{
 try{

 await prisma.village.create({
   data:{
      code:"V001",
      name:"Kalyandurg",
      districtCode:"ATP"
   }
 });

 res.send("Village Added");

 }catch(err){
   res.json({error:err.message});
 }
});
app.get("/villages", async(req,res)=>{
 const villages = await prisma.village.findMany();
 res.json(villages);
});
app.get("/states/:code/districts", async(req,res)=>{
 const districts = await prisma.district.findMany({
   where:{
      stateCode:req.params.code
   }
 });
 res.json(districts);
});

app.get("/villages", async(req,res)=>{
 const villages = await prisma.village.findMany();
 res.json(villages);
});

app.get("/search", async(req,res)=>{
 const q=req.query.q || "";
 const results = await prisma.village.findMany({
   where:{
      name:{
        contains:q
      }
   }
 });
 res.json(results);
});
module.exports = app;