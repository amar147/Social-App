import mongoose, { HydratedDocument } from 'mongoose';
import { IPost } from '../../common/interface';
import { PostPrivacyEnum, ReactionEnum } from '../../common/enum';


const postSchema = new mongoose.Schema<IPost>({
    content:{
        type:String,
        required:function(this: IPost):boolean{
            return !this.attachments || this.attachments.length === 0;
        }
    },

    attachments:[String],

    mentions:[
        {
            type:mongoose.Types.ObjectId,
            ref:'User'
        }
    ],

    folderId:{
        type:Number,
        required:true
    }, // R2 cloud folder id
    
    postPrivacy:{
        type:Number,
        enum:Object.values(PostPrivacyEnum).filter(v => typeof v === 'number'),
        default:PostPrivacyEnum.PUBLIC
    },

    allowShare:{
        type:Boolean,
        default:true
    },

    deletedAt:Date,

    restoredAt:Date,

    createdBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true,
    },

    sharedBy:[
        {
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true,
    },
    ],

    reaction:[{
        type:Number,
        enum:ReactionEnum,
        default:ReactionEnum.LIKE

    }]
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
