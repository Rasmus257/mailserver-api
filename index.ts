import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import bodyParser from 'body-parser';
import multer from 'multer';
import nodemailer from 'nodemailer';
import path from 'path';
import { config } from 'dotenv';
config();

const api = express();
const upload = multer({ dest: 'uploads/' });
const port = process.env.PORT || 3000;

api.use(cors()); //För cors på api || https://www.npmjs.com/package/cors (https://en.wikipedia.org/wiki/Cross-origin_resource_sharing)
api.use(helmet()); //lägger till headers som skyddar api || https://www.npmjs.com/package/helmet
api.use(bodyParser.json());
api.use(bodyParser.urlencoded({ extended: true }));

api.post('/send-mail', upload.single('attachment'), async (req: Request, res: Response): Promise<any> => {
  console.debug(req.headers);
  console.debug(req.file);
  console.debug(req.body);
  /*
  {
    "mail": "mail.address@gmail.com"
    "title": "my title"
    "text": "bla bla bla.. yapiing"
  }
  */
  const mailAddress = req.body.mail;
  const mailSubject = req.body.subject;
  const mailBody = req.body.text;

  switch (true) {
    case !mailAddress:
      res.status(400).send('Missing mail address');
      return;
    case !mailSubject:
      res.status(400).send('Missing email subject');
      return;
    case !mailBody:
      res.status(400).send('Missing email text');
      return;
  }
  // console.debug(mailAddress, req.body.mail);
  // console.debug(mailSubject, req.body.subject);
  // console.debug(mailBody, req.body.text);

  const attachment: any = req.file;

  try {
    const transporter = nodemailer.createTransport({
      host: 'cyberconsulting.se',
      port: 25, //587
      secure: false,
      auth: {
        user: process.env.USER,
        pass: process.env.PASS,
      },
      debug: true,
      logger: true,
    });

    const mailOptions: nodemailer.SendMailOptions = {
      from: 'info@cyberconsulting.se',
      to: mailAddress,
      subject: mailSubject,
      text: mailBody,
      ...(attachment && {
        attachments: [
          {
            filename: attachment.originalname,
            path: path.resolve(attachment.path),
          },
        ],
      }),
    };

    await transporter.sendMail(mailOptions);

    res.status(200).json({ message: 'Mail sent' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to send mail.' });
  }
});

api.listen(port, () => {
  console.log(`API running on http://localhost:${port}`);
});
