// import {EventEmitter} from 'node:events';
// import { sendEmail } from './send.email';


// export const emailEvent= new EventEmitter();
// emailEvent.on('sendEmail',async ({recipients, subject, html})=>{
//     await sendEmail({
//         ...recipients,
//         subject,
//         html,
//     })
// }).addListener


import { EventEmitter } from "node:events";
import { sendEmail } from "./send.email";
import { IEmailEvent } from "../../interface";

export const emailEvent = new EventEmitter();




emailEvent.on("sendEmail", async ({ recipients, subject, html }: IEmailEvent) => {
  try {
    await sendEmail({
      ...recipients,
      subject,
      html,
    });
  } catch (error) {
    console.error("Failed to send email:", error);
  }
});