export class PostResolver{
    constructor(){}
    getPost=async (parent:unknown, args:{postId: string}, ctx: any)=>{
                    return {content:`This is the post with id `};

                }
}
export const postResolver=new PostResolver()