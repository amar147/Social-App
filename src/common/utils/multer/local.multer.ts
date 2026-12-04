import multer, { Multer } from "multer";
import { randomUUID } from "node:crypto";
import { writeFile, mkdir, unlink } from "node:fs/promises";
import { resolve, join, sep } from "node:path";
import { Request } from "express";
import { fileTypeFromBuffer } from "file-type";
import { BadRequestException } from "../../exceptions/index.js";
import type { IFile } from "../../types/index.js";

export const fileValidation = {
  image: ["image/jpeg", "image/png", "image/webp"],
  files: ["application/json", "application/pdf"],
} as const;

const UPLOADS_ROOT = resolve(process.cwd(), "uploads");

interface LocalUploadOptions {
  fileSize?: number; // بالميجابايت
}

interface ProcessFileOptions {
  customPath?: string;
  validation?: readonly string[];
  file: IFile;
}

interface ProcessArrayOptions {
  customPath?: string;
  validation?: readonly string[];
  files: IFile[];
}

export const localFileUpload = ({
  fileSize = 5,
}: LocalUploadOptions = {}): Multer => {
  const storage = multer.memoryStorage();
  return multer({
    storage,
    limits: { fileSize: fileSize * 1024 * 1024 },
  });
};

export const processFile = async ({
  customPath = "general",
  validation = [],
  file,
}: ProcessFileOptions): Promise<string> => {
  // التحقق من النوع الحقيقي للملف من الـ buffer مش من الـ mimetype
  const result = await fileTypeFromBuffer(file.buffer);

  if (!result || !validation.includes(result.mime)) {
    throw new BadRequestException("Invalid file format");
  }

  // حماية من path traversal (زي ../../)
  const absoluteFolderPath = resolve(UPLOADS_ROOT, customPath);
  if (
    absoluteFolderPath !== UPLOADS_ROOT &&
    !absoluteFolderPath.startsWith(UPLOADS_ROOT + sep)
  ) {
    throw new BadRequestException("Invalid upload path");
  }

  await mkdir(absoluteFolderPath, { recursive: true });

  const fileName = `${randomUUID()}.${result.ext}`;
  await writeFile(join(absoluteFolderPath, fileName), file.buffer);

  const relativeFolderPath = join("uploads", customPath).replace(/\\/g, "/");
  const publicPath = `/${relativeFolderPath}/${fileName}`;

  // بنخزن المسار على الملف عشان cleanupUploadedFiles يقدر يمسحه
  file.path = publicPath;

  return publicPath;
};

export const processArray = async ({
  customPath = "general",
  validation = [],
  files,
}: ProcessArrayOptions): Promise<string[]> => {
  return Promise.all(
    files.map((file) => processFile({ customPath, validation, file })),
  );
};

export const deleteLocalFile = async (relativePath?: string): Promise<void> => {
  if (!relativePath) return;
  try {
    const cleanPath = relativePath.startsWith("/")
      ? relativePath.slice(1)
      : relativePath;
    const absolutePath = resolve(process.cwd(), cleanPath);

    // مانمسحش أي حاجة برا فولدر uploads
    if (!absolutePath.startsWith(UPLOADS_ROOT + sep)) return;

    await unlink(absolutePath);
  } catch {
    // بنتجاهل الخطأ عمداً: الملف ممكن يكون اتمسح أصلاً
  }
};

export const cleanupUploadedFiles = async (req: Request): Promise<void> => {
  if (req.file?.path) {
    await deleteLocalFile(req.file.path);
  }

  if (Array.isArray(req.files)) {
    await Promise.all(req.files.map((file) => deleteLocalFile(file.path)));
  } else if (req.files && typeof req.files === "object") {
    const allFiles = Object.values(req.files).flat();
    await Promise.all(allFiles.map((file) => deleteLocalFile(file.path)));
  }
};

// --- الإضافات الجديدة فقط ---

interface ValidateBufferOptions {
  file?: IFile;
  validation?: readonly string[];
}

interface ValidateArrayBuffersOptions {
  files?: IFile[];
  validation?: readonly string[];
}

export const validateFileBuffer = async ({
  file,
  validation = [],
}: ValidateBufferOptions) => {
  if (!file || !file.buffer) {
    throw new BadRequestException("File is required");
  }

  const result = await fileTypeFromBuffer(file.buffer);

  if (!result || (validation.length > 0 && !validation.includes(result.mime))) {
    throw new BadRequestException("Invalid file format");
  }

  return result;
};

export const validateArrayBuffers = async ({
  files = [],
  validation = [],
}: ValidateArrayBuffersOptions) => {
  if (!files || files.length === 0) {
    throw new BadRequestException("Files are required");
  }

  return Promise.all(
    files.map((file) => validateFileBuffer({ file, validation })),
  );
};
