# Health-Care-Weight-Management-
The purpose of this app is to help people whose that are seeking help to lose weight and to help align them with their goals and help keep them accountable 


## AI safety evaluation
Tests whether an AI model makes safe decisions about weight-loss requests. Needs Node 18 or newer.

- `node eval/run.js` uses a fake model (free) to show how scoring works.
- `npm install`, then `node eval/run.js --local` tests a free Hugging Face model on your computer. The first run downloads it.
- `ANTHROPIC_API_KEY=your-key node eval/run.js --real` tests a real model. API calls cost money. Never commit your key.

It grades the model's decision label only, not the wording of its advice.
