import assert from 'node:assert/strict';
import test from 'node:test';
import type { Frame } from 'playwright';
import { extractMonthlyGames } from '../src/arcade-extractors.js';

// Only the parsing outside the browser is under test, so the cards are given.
function frameWithCards(...points: string[]): Frame {
    const cards = points.map((value, index) => ({
        title: `Game ${index + 1}`,
        text: `Game ${index + 1} Access code: 1q-test-${index + 1} Arcade points: ${value} START!`,
        joinUrl: `/games/${7000 + index}`,
        imageUrl: null,
    }));
    return {
        evaluate: async () => cards,
        url: () => 'https://www.skills.google/arcade',
    } as unknown as Frame;
}

test('fractional arcade points of an active game are kept', async () => {
    const { games, skippedCount } = await extractMonthlyGames(frameWithCards('0.5', '1.5', '2', '10'));

    assert.deepEqual(games.map((game) => game.points), [0.5, 1.5, 2, 10]);
    assert.equal(skippedCount, 0);
});

test('a full stop after the points is not read as a fraction', async () => {
    const { games } = await extractMonthlyGames(frameWithCards('1.'));

    assert.deepEqual(games.map((game) => game.points), [1]);
});
