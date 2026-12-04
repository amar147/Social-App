import express from 'express';
import {authController, userController} from './modules'
import { globalErrorHandle } from './middleware';
import { connectDB } from './DB/db.connecttion';
import {  PORT } from './config';
import { cloudService, notificationService } from './common/services';
import { pipeline } from 'stream';
import { promisify } from 'util'; 

const s3WriteRes = promisify(pipeline);
// import { createHandler } from 'graphql-http/lib/use/express';
const app: express.Application = express();
app.use(express.json())




// array    
app.get(`/uploads/*path`,async (req: express.Request, res: express.Response):  Promise<void>=>{
    const Key : string = (req.params.path as unknown as string[]).join("/")
    const response = await cloudService.getAsset({Key})
    return  await s3WriteRes(response.Body as unknown as NodeJS.ReadableStream, res)
}
)

app.post('/send-notification', async(req: express.Request, res: express.Response): Promise<express.Response> =>{
    await notificationService.sendNotification({token:req.body.token, title:'asdsa', body:'asdsadsadsa'})
    return res.status(200).json({data:req.body})
})

connectDB(app,PORT)
app.all('/',async (req: express.Request, res: express.Response):Promise<express.Response> => {
    return res.status(200).json("Welcome In BackEnd API")
});
app.use('/auth',authController) 
app.use('/user',userController)
app.use(globalErrorHandle)

// const schema = new GraphQLSchema({

//     // query mutation 
//     query:new GraphQLObjectType({
//         // name unique 
//         name:"ROOT_SCHEMA_QUERY",
//         fields:{
//             //EndPoint
//             sayHi:{
//                 type:new  GraphQLNonNull(GraphQLString),
//                 args:{
//                     name:{
//                         type: new GraphQLNonNull(GraphQLString),
//                         description:"UserName"
//                     }
//                 },
//                 //return
//                 resolve:(parent : unknown , args:{name:string}):String=>{
//                     console.log({args});
//                     return ""
//                 }
//             } 
//         }

//     })
// })
// app.all('/graphql', createHandler({schema})) 