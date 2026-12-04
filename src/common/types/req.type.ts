import { HUser } from '../../DB/model';

declare global {
    namespace Express {
        interface Request {
            user?: HUser;
        }
    }
}