"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const modules_1 = require("./modules");
const middleware_1 = require("./middleware");
const db_connecttion_1 = require("./DB/db.connecttion");
const config_1 = require("./config");
const services_1 = require("./common/services");
const stream_1 = require("stream");
const util_1 = require("util");
const graphql_1 = require("./modules/graphql");
const s3WriteRes = (0, util_1.promisify)(stream_1.pipeline);
const express_2 = require("graphql-http/lib/use/express");
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.get(`/uploads/*path`, async (req, res) => {
    const Key = req.params.path.join("/");
    const response = await services_1.cloudService.getAsset({ Key });
    return await s3WriteRes(response.Body, res);
});
app.post('/send-notification', async (req, res) => {
    await services_1.notificationService.sendNotification({ token: req.body.token, title: 'asdsa', body: 'asdsadsadsa' });
    return res.status(200).json({ data: req.body });
});
(0, db_connecttion_1.connectDB)(app, config_1.PORT);
app.all('/', async (req, res) => {
    return res.status(200).json("Welcome In BackEnd API");
});
app.use('/auth', modules_1.authController);
app.use('/user', modules_1.userController);
app.use('/post', modules_1.postController);
app.all('/graphql', (0, express_2.createHandler)({ schema: graphql_1.schema }));
app.use(middleware_1.globalErrorHandle);
