"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostModel = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const enum_1 = require("../../common/enum");
const postSchema = new mongoose_1.default.Schema({
    content: {
        type: String,
        required: function () {
            return !this.attachments || this.attachments.length === 0;
        }
    },
    createdBy: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    allowShare: {
        type: Boolean,
        default: true
    },
    attachments: [String],
    folderId: String,
    tags: [{
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: 'User',
        }],
    postPrivacy: {
        type: Number,
        enum: Object.values(enum_1.PostPrivacyEnum).filter(v => typeof v === 'number'),
        default: enum_1.PostPrivacyEnum.PUBLIC
    },
    deletedAt: Date,
    restoredAt: Date,
}, {
    timestamps: true,
    strict: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
});
postSchema.index({ deletedAt: 1 });
postSchema.pre(['find', 'findOne', 'findOneAndUpdate', 'updateOne', 'updateMany', 'countDocuments'], function () {
    if (this.getOptions().paranoid === false)
        return;
    this.where({ deletedAt: { $exists: false } });
});
postSchema.pre('aggregate', function () {
    if (this.options.paranoid === false)
        return;
    this.pipeline().unshift({ $match: { deletedAt: { $exists: false } } });
});
postSchema.methods.softDelete = function () {
    this.deletedAt = new Date();
    return this.save();
};
postSchema.methods.restore = function () {
    this.deletedAt = undefined;
    this.restoredAt = new Date();
    return this.save();
};
exports.PostModel = mongoose_1.default.models.Post || mongoose_1.default.model('Post', postSchema);
