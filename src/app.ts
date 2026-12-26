import express, { type Request, type Response } from "express"
import cors from "cors"
import { apiRouter } from "./routes.ts/index.js";
import stripe from "stripe";
import "dotenv/config"
const app = express()
export const port = 5000

export const Stripe = new stripe(process.env.STRIPE_SECRET_KEY as string);
app.use(cors());
app.use(express.json())

app.use("/api/v1",apiRouter)

app.get('/', (req:Request, res:Response) => {
  res.send('Hello World!')
})


export default app