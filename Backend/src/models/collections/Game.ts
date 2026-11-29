class Game {
    id: number;
    title: string;

    constructor(id: number, title: string){
        this.id = id;
        this.title = title;
    }
}

const games : Game[] = [
    new Game(1, "Halo 3"),
    new Game(2, "Overwatch"),
    new Game(3, "Fortnite"),
    new Game(4, "Minecraft"),
    new Game(5, "Mario Kart")
];

function getAllGames() : Game[] {
    return games;
}

function getGameTitle(id: number) : string {
    const game = games.find(game => game.id === id);
    if (game) {
        return game.title;
    }
    return "";
}

export {Game, getAllGames, getGameTitle}
