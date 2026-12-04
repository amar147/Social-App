import {
  DeleteObjectCommand,
  DeleteObjectCommandOutput,
  DeleteObjectsCommand,
  DeleteObjectsCommandOutput,
  GetObjectCommand,
  GetObjectCommandOutput,
  ListObjectsV2Command,
  ObjectCannedACL,
  ObjectIdentifier,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import {
  APP_NAME,
  R2_ACCESS_KEY,
  R2_BUCKET_NAME,
  R2_ENDPOINT,
  R2_SECRECT_ACCESS_KEY,
} from "../../config";
import { IFile } from "../types";
import { randomUUID } from "node:crypto";
import { BadRequestException } from "../exceptions";
import { Progress, Upload } from "@aws-sdk/lib-storage";

export class CloudService {
  private readonly client: S3Client;

  constructor() {
    this.client = new S3Client({
      region: "auto",
      endpoint: R2_ENDPOINT,
      credentials: {
        accessKeyId: R2_ACCESS_KEY,
        secretAccessKey: R2_SECRECT_ACCESS_KEY,
      },
    });
  }

  async uploadAsset({
    Bucket = R2_BUCKET_NAME,
    ACL = ObjectCannedACL.private,
    path = "Public",
    file,
  }: {
    Bucket?: string;
    ACL?: ObjectCannedACL;
    path?: string;
    file: IFile;
  }): Promise<string> {
    const command = new PutObjectCommand({
      Bucket,
      ACL,
      Key: `${APP_NAME}/${path}/${randomUUID()}_${file?.originalname}`,
      Body: file.buffer,
      ContentType: file?.mimetype,
    });
    if (!command.input.Key)
      throw new BadRequestException("Fail To Upload This Asset");
    await this.client.send(command);
    return command.input.Key;
  }

  async uploadLargeAsset({
    partSize = 5,
    Bucket = R2_BUCKET_NAME,
    ACL = ObjectCannedACL.private,
    path = "Public",
    file,
  }: {
    partSize?: number;
    Bucket?: string;
    ACL?: ObjectCannedACL;
    path?: string;
    file: IFile;
  }): Promise<string> {
    const upload = new Upload({
      client: this.client,
      params: {
        Bucket,
        Key: `${APP_NAME}/${path}/${randomUUID()}_${file?.originalname}`,
        ACL,
        Body: file.buffer,
        ContentType: file?.mimetype,
      },
      partSize: partSize * 1024 * 1024,
    });

    upload.on("httpUploadProgress", (progress: Progress) => {
      console.log({ progress });
    });

    const result = await upload.done();
    if (!result.Key) {
      throw new BadRequestException("Fail To Upload This Asset");
    }
    return result.Key;
  }

  async uploadAssets({
    Bucket = R2_BUCKET_NAME,
    ACL = ObjectCannedACL.private,
    path = "Public",
    files,
  }: {
    Bucket?: string;
    ACL?: ObjectCannedACL;
    path?: string;
    files: IFile[];
  }): Promise<string[]> {
    if (!files || files.length === 0) {
      throw new BadRequestException("Files are required");
    }

    return Promise.all(
      files.map((file) =>
        this.uploadAsset({
          Bucket,
          ACL,
          path,
          file,
        }),
      ),
    );
  }

  async uploadLargeAssets({
    partSize = 5,
    Bucket = R2_BUCKET_NAME,
    ACL = ObjectCannedACL.private,
    path = "Public",
    files,
  }: {
    partSize?: number;
    Bucket?: string;
    ACL?: ObjectCannedACL;
    path?: string;
    files: IFile[];
  }): Promise<string[]> {
    if (!files || files.length === 0) {
      throw new BadRequestException("Files are required");
    }

    return Promise.all(
      files.map((file) =>
        this.uploadLargeAsset({
          partSize,
          Bucket,
          ACL,
          path,
          file,
        }),
      ),
    );
  }

  async getAsset({
    Bucket = R2_BUCKET_NAME,
    Key,
  }: {
    Bucket?: string;
    Key: string;
  }): Promise< GetObjectCommandOutput>  {
    const command = new GetObjectCommand({
      Bucket,
      Key,
    })
    if (!command.input.Key)
      throw new BadRequestException("Fail To Retrieve This Asset");

    return await this.client.send(command);

  }

  async deleteAsset({
    Bucket = R2_BUCKET_NAME,
    Key,
  }: {
    Bucket?: string;
    Key: string;
  }): Promise< DeleteObjectCommandOutput>  {
    const command = new DeleteObjectCommand({
      Bucket,
      Key,
    })
    if (!command.input.Key)
      throw new BadRequestException("Fail To Delete This Asset");
    return await this.client.send(command);
  }

  async deleteAssets({
    Bucket = R2_BUCKET_NAME,
    Keys,
    Quiet = false,
  }: {
    Bucket?: string;
    Keys: string[];
    Quiet?: boolean;
  }): Promise<DeleteObjectsCommandOutput> {
    if (!Keys?.length) {
      throw new BadRequestException("Keys array is required to delete assets");
    }

    const Objects: ObjectIdentifier[] = Keys.map((Key) => ({ Key }));

    const command = new DeleteObjectsCommand({
      Bucket,
      Delete: {
        Objects,
        Quiet,
      },
    });

    return await this.client.send(command);
  }

  async deleteFolder({
    Bucket = R2_BUCKET_NAME,
    path,
  }: {
    Bucket?: string;
    path: string;
  }): Promise<DeleteObjectsCommandOutput | void> {
    if (!path) {
      throw new BadRequestException("Folder path is required");
    }

    const Prefix = path.endsWith("/") ? path : `${path}/`;
    const listCommand = new ListObjectsV2Command({
      Bucket,
      Prefix,
    });

    const { Contents } = await this.client.send(listCommand);

    if (!Contents?.length) {
      return;
    }

    const Keys = Contents.map((item) => item.Key).filter(
      (key): key is string => Boolean(key)
    );

    if (!Keys.length) {
      return;
    }










}






}


export const cloudService = new CloudService();