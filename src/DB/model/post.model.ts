import mongoose, { HydratedDocument } from 'mongoose';
import { IPost } from '../../common/interface';
import { PostPrivacyEnum } from '../../common/enum';


const postSchema = new mongoose.Schema<IPost>({
    content:{
        type:String,
        required:function(this: IPost):boolean{
            return !this.attachments || this.attachments.length === 0;
        }
    },

    createdBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true,
    },

    allowShare:{
        type:Boolean,
        default:true
    },

    attachments:[String],
    
    folderId:String, // R2 cloud folder id


    tags:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
    }],

    postPrivacy:{
        type:Number,
        enum:Object.values(PostPrivacyEnum).filter(v => typeof v === 'number'),
        default:PostPrivacyEnum.PUBLIC
    },

    deletedAt:Date,
    
    restoredAt:Date,
},{
    timestamps:true,
    strict:true,
    toObject:{virtuals:true},
    toJSON:{virtuals:true},
});



postSchema.index({ deletedAt: 1 });

// فلتر تلقائي: يخفي البوستات المحذوفة من كل الـ queries
postSchema.pre(
    ['find', 'findOne', 'findOneAndUpdate', 'updateOne', 'updateMany', 'countDocuments'],
    function () {
        // لو عايز تجيب المحذوف كمان: .setOptions({ paranoid: false })
        if (this.getOptions().paranoid === false) return;
        this.where({ deletedAt: { $exists: false } });
    }
);

// نفس الفكرة للـ aggregate
postSchema.pre('aggregate', function () {
    if (this.options.paranoid === false) return;
    this.pipeline().unshift({ $match: { deletedAt: { $exists: false } } });
});

// حذف (soft)
postSchema.methods.softDelete = function () {
    this.deletedAt = new Date();
    return this.save();
};

// استرجاع
postSchema.methods.restore = function () {
    this.deletedAt = undefined;
    this.restoredAt = new Date();
    return this.save();
};



export const PostModel = (mongoose.models.Post as mongoose.Model<IPost>) || mongoose.model<IPost>('Post', postSchema);
export type HPost=HydratedDocument<IPost>;
