import { writeFile } from 'fs/promises';

const res = await fetch(
    `https://api.wikimedia.org/feed/v1/wikipedia/en/onthisday/all/09/16`,
    {
        headers: {
            'User-Agent': 'HistoryApp/1.0 (dev@example.com)'
        }
    }
);
await writeFile("text.json", JSON.stringify(await res.json(), null, 2), 'utf8');