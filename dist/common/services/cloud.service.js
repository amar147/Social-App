"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cloudService = exports.CloudService = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
const config_1 = require("../../config");
const node_crypto_1 = require("node:crypto");
const exceptions_1 = require("../exceptions");
const lib_storage_1 = require("@aws-sdk/lib-storage");
class CloudService {
    client;
    constructor() {
        this.client = new client_s3_1.S3Client({
            region: "auto",
            endpoint: config_1.R2_ENDPOINT,
            credentials: {
                accessKeyId: config_1.R2_ACCESS_KEY,
                secretAccessKey: config_1.R2_SECRECT_ACCESS_KEY,
            },
        });
    }
    async uploadAsset({ Bucket = config_1.R2_BUCKET_NAME, ACL = client_s3_1.ObjectCannedACL.private, path = "Public", file, }) {
        const command = new client_s3_1.PutObjectCommand({
            Bucket,
            ACL,
            Key: `${config_1.APP_NAME}/${path}/${(0, node_crypto_1.randomUUID)()}_${file?.originalname}`,
            Body: file.buffer,
            ContentType: file?.mimetype,
        });
        if (!command.input.Key)
            throw new exceptions_1.BadRequestException("Fail To Upload This Asset");
        await this.client.send(command);
        return command.input.Key;
    }
    async uploadLargeAsset({ partSize = 5, Bucket = config_1.R2_BUCKET_NAME, ACL = client_s3_1.ObjectCannedACL.private, path = "Public", file, }) {
        const upload = new lib_storage_1.Upload({
            client: this.client,
            params: {
                Bucket,
                Key: `${config_1.APP_NAME}/${path}/${(0, node_crypto_1.randomUUID)()}_${file?.originalname}`,
                ACL,
                Body: file.buffer,
                ContentType: file?.mimetype,
            },
            partSize: partSize * 1024 * 1024,
        });
        upload.on("httpUploadProgress", (progress) => {
            console.log({ progress });
        });
        const result = await upload.done();
        if (!result.Key) {
            throw new exceptions_1.BadRequestException("Fail To Upload This Asset");
        }
        return result.Key;
    }
    async uploadAssets({ Bucket = config_1.R2_BUCKET_NAME, ACL = client_s3_1.ObjectCannedACL.private, path = "Public", files, }) {
        if (!files || files.length === 0) {
            throw new exceptions_1.BadRequestException("Files are required");
        }
        return Promise.all(files.map((file) => this.uploadAsset({
            Bucket,
            ACL,
            path,
            file,
        })));
    }
    async uploadLargeAssets({ partSize = 5, Bucket = config_1.R2_BUCKET_NAME, ACL = client_s3_1.ObjectCannedACL.private, path = "Public", files, }) {
        if (!files || files.length === 0) {
            throw new exceptions_1.BadRequestException("Files are required");
        }
        return Promise.all(files.map((file) => this.uploadLargeAsset({
            partSize,
            Bucket,
            ACL,
            path,
            file,
        })));
    }
    async getAsset({ Bucket = config_1.R2_BUCKET_NAME, Key, }) {
        const command = new client_s3_1.GetObjectCommand({
            Bucket,
            Key,
        });
        if (!command.input.Key)
            throw new exceptions_1.BadRequestException("Fail To Retrieve This Asset");
        return await this.client.send(command);
    }
    async deleteAsset({ Bucket = config_1.R2_BUCKET_NAME, Key, }) {
        const command = new client_s3_1.DeleteObjectCommand({
            Bucket,
            Key,
        });
        if (!command.input.Key)
            throw new exceptions_1.BadRequestException("Fail To Delete This Asset");
        return await this.client.send(command);
    }
    async deleteAssets({ Bucket = config_1.R2_BUCKET_NAME, Keys, Quiet = false, }) {
        if (!Keys?.length) {
            throw new exceptions_1.BadRequestException("Keys array is required to delete assets");
        }
        const Objects = Keys.map((Key) => ({ Key }));
        const command = new client_s3_1.DeleteObjectsCommand({
            Bucket,
            Delete: {
                Objects,
                Quiet,
            },
        });
        return await this.client.send(command);
    }
    async deleteFolder({ Bucket = config_1.R2_BUCKET_NAME, path, }) {
        if (!path) {
            throw new exceptions_1.BadRequestException("Folder path is required");
        }
        const Prefix = path.endsWith("/") ? path : `${path}/`;
        const listCommand = new client_s3_1.ListObjectsV2Command({
            Bucket,
            Prefix,
        });
        const { Contents } = await this.client.send(listCommand);
        if (!Contents?.length) {
            return;
        }
        const Keys = Contents.map((item) => item.Key).filter((key) => Boolean(key));
        if (!Keys.length) {
            return;
        }
    }
}
exports.CloudService = CloudService;
exports.cloudService = new CloudService();
