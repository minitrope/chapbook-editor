import {parseTwee} from "extwee";
import {init} from './game-init';

const playButton = document.getElementById('play-button');

playButton?.addEventListener("click", async () => {
    const sourceEl = document.getElementById('game-source') as HTMLTextAreaElement;

    if (sourceEl) {
        const source: string | null = sourceEl.value;

        if (source) {
            console.log("game init");
            await gameInit(source);
        }
    }
});

async function getGameHtml(url: string): Promise<string> {
    const response = await fetch(url);

    if (response.ok == false) {
        throw new Error("Failed to fetch game html");
    }

    return await response.text();
};

export async function gameInit(source: string) {
    const story = parseTwee(source);

    story.name = 'Demo';
    story.start = 'Start';

    const gameHtml = await getGameHtml('/game.html');
    console.log(gameHtml);
    const gameEl = document.getElementById('game-container');

    if (gameEl != null) {
        gameEl.outerHTML = gameHtml;
    }

    const twineHtml = story.toTwine2HTML();
    const twineEl = document.getElementById('twine-data');

    if (twineEl != null) {
        twineEl.outerHTML = twineHtml;
    } else {
        throw new Error("Failed to find twine-data element");
    }

    init();
}