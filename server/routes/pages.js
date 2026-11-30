import { join } from 'node:path';

const pages = [
    'index',
    'front-desk',
    'race-control',
    'lap-line-tracker',
    'leader-board',
    'next-race',
    'race-countdown',
    'race-flags'
];

export function setUpPages(app, publicDir) {
    app.get('/:page', (req, res) => {
        const { page } = req.params;

        if (!pages.includes(page)) {
            return res.status(404).send('Page not found');
        }

        res.sendFile(join(publicDir, `${page}.html`));
    });
}