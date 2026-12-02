import express, { NextFunction, Request, Response } from "express";
import { PORT } from "./config/config";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { GlobalErrorHandling } from "./common/utills/globalError";
import authRouter from "./module/auth/auth.route";
import ConnectionDB from "./DB/connection";
import  RedisService  from "./DB/redis.connection";
import { S3Service } from "./DB/s3.service";
import { pipeline } from "stream";
import NotificationService from "./DB/notification.service";

const Limiter = rateLimit({
    windowMs: 5 * 60 * 1000,
    limit: 20,
    message: {
        message: "Too many requests"
    }
});

const app = express();
ConnectionDB()
RedisService.connect()
app.use(express.json());
app.use(Limiter);
app.use(helmet());
app.use(cors());
app.use("/auth", authRouter);

app.get("/upload", async (req: Request, res: Response, next: NextFunction) => {
    const {folderName} = req.query as {folderName:string}

    const {Contents} = await new S3Service().getFiles(folderName)
    const result = Contents?.map((file)=>{
        return {
            Key:file.Key,
        }
    })
    res.status(200).json({result})

    
})

app.delete("/upload", async (req: Request, res: Response, next: NextFunction) => {
    const {Key} = req.query as {Key:string}

    const data = await new S3Service().deleteFile(Key)
    
    res.status(200).json({data})

    
})

app.delete("/delete", async (req: Request, res: Response, next: NextFunction) => {
    const {Keys} = req.body as {Keys:string[]}

    const data = await new S3Service().deleteFiles(Keys)
    
    res.status(200).json({data})

    
})

app.get("/upload/pre-signed/*path", async (req: Request, res: Response, next: NextFunction) => {
    const { path } = req.params as { path: string[] }
    const Key = path.join("/")
    const {download} = req.query as {download?:string}

    const result = await new S3Service().getSignedUrl(Key, download === "download" ? 1 : undefined)
    res.status(200).json({url:result})

    
})

app.get("/upload/*path", async (req: Request, res: Response, next: NextFunction) => {
    const { path } = req.params as { path: string[] }
    const Key = path.join("/")
    const {download} = req.query 

    const result = await new S3Service().getFile(Key)
    const stream = result.Body as NodeJS.ReadableStream

    res.setHeader("Content-type", result.ContentType!)
    res.setHeader("cross-origin-resource-policy", "cross-origin")
    if(download&&download === "true"){
    res.setHeader("Content-Disposition", `attachment; filename="${path.pop()}"`)
    }
    pipeline(stream, res, (err) => {
        if (err) next(err)
    })
})
app.post("/send-notification", async (req: Request, res: Response, next: NextFunction) => {
    console.log(req.body)
    await NotificationService.sendNotification({
        token:req.body.token,
        data:{
            title:"hi hi hi",
            body:"hi ahmed"
        }
    })
})
app.use(GlobalErrorHandling);
app.listen(PORT, () => {
    console.log(`Server Running on port ${PORT}`);
});