import express, { type Request, type Response } from "express"
import cors from "cors"
import { apiRouter } from "./routes.ts/index.js";
const app = express()
export const port = 5000

app.use(cors());
app.use(express.json())

app.use("/api/v1",apiRouter)

app.get('/', (req:Request, res:Response) => {
  res.send('Hello World!')
})


export default app
