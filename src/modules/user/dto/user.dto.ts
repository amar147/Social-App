import {z} from 'zod'
import { friendRequestActionSchema, sendFriendRequestSchema } from '../user.validation'

export type FriendRequestDto= z.infer<ReturnType<typeof sendFriendRequestSchema>>['body']
export type FriendRequestActionDto = z.infer<ReturnType<typeof friendRequestActionSchema>>['params']