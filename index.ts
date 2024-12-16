import express, { Request, Response } from 'express';
import bodyParser from 'body-parser';
import multer from 'multer';
import nodemailer from 'nodemailer';
import path from 'path';

const app = express();
const upload = multer({ dest: 'uploads/' });
const port = 3000;

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.post('/send-mail', upload.single('attachment'), async (req: Request, res: Response): Promise<any> => {
  console.debug(req.headers);
  console.debug(req.file);
  console.debug(req.body);
  /*
  {
    "mail": "mail.address@gmail.com"
    "title": "my title"
    "text": "bla bla bla.. yapping"
  }
  */
  const { mailAddress, mailSubject, mailBody } = req.body;

  switch (true) {
    case !req.body.mail:
      res.status(400).send('Missing mail address');
      return;
    case !req.body.subject:
      res.status(400).send('Missing email subject');
      return;
    case !req.body.text:
      res.status(400).send('Missing email text');
      return;
  }
  console.log(req.body.mail);
  console.log(req.body.subject);
  console.log(req.body.text);

  const attachment: any = req.file;

  try {
    const transporter = nodemailer.createTransport({
      host: 'cyberconsulting.se',
      port: 25, //587
      secure: true,
      auth: {
        user: 'admin@cyberconsulting.se',
        pass: 'Test123',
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

app.listen(port, () => {
  console.log(`API running on http://localhost:${port}`);
});
