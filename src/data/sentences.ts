
type ConjugationBucket = 'ich' | 'du' | 'er' | 'wir' | 'ihr' | 'sie';

interface Subject {
    en: string;
    de: string;
    bucket: ConjugationBucket;
    thirdPerson: boolean;
}

const SUBJECTS: Subject[] = [
    { en: 'I', de: 'ich', bucket: 'ich', thirdPerson: false },
    { en: 'you', de: 'du', bucket: 'du', thirdPerson: false },
    { en: 'he', de: 'er', bucket: 'er', thirdPerson: true },
    { en: 'she', de: 'sie', bucket: 'er', thirdPerson: true },
    { en: 'we', de: 'wir', bucket: 'wir', thirdPerson: false },
    { en: 'you all', de: 'ihr', bucket: 'ihr', thirdPerson: false },
    { en: 'they', de: 'sie', bucket: 'sie', thirdPerson: false },
];

interface VerbObject {
    article: string;
    noun: string;
    en: string;
}

const ARTICLE_OPTIONS = ['der', 'die', 'das', 'den'];

interface Verb {
    de: Record<ConjugationBucket, string>;
    enBase: string;
    en3rd: string;
    objects: VerbObject[];
}

const VERBS: Verb[] = [
    {
        de: { ich: 'spiele', du: 'spielst', er: 'spielt', wir: 'spielen', ihr: 'spielt', sie: 'spielen' },
        enBase: 'play',
        en3rd: 'plays',
        objects: [
            { article: 'das', noun: 'Spiel', en: 'the game' },
            { article: 'die', noun: 'Gitarre', en: 'the guitar' },
            { article: 'das', noun: 'Klavier', en: 'the piano' },
        ],
    },
    {
        de: { ich: 'sehe', du: 'siehst', er: 'sieht', wir: 'sehen', ihr: 'seht', sie: 'sehen' },
        enBase: 'see',
        en3rd: 'sees',
        objects: [
            { article: 'den', noun: 'Film', en: 'the movie' },
            { article: 'das', noun: 'Foto', en: 'the photo' },
            { article: 'den', noun: 'Hund', en: 'the dog' },
        ],
    },
    {
        de: { ich: 'esse', du: 'isst', er: 'isst', wir: 'essen', ihr: 'esst', sie: 'essen' },
        enBase: 'eat',
        en3rd: 'eats',
        objects: [
            { article: 'den', noun: 'Apfel', en: 'the apple' },
            { article: 'das', noun: 'Brot', en: 'the bread' },
            { article: 'die', noun: 'Suppe', en: 'the soup' },
        ],
    },
    {
        de: { ich: 'trinke', du: 'trinkst', er: 'trinkt', wir: 'trinken', ihr: 'trinkt', sie: 'trinken' },
        enBase: 'drink',
        en3rd: 'drinks',
        objects: [
            { article: 'das', noun: 'Wasser', en: 'the water' },
            { article: 'den', noun: 'Kaffee', en: 'the coffee' },
            { article: 'den', noun: 'Tee', en: 'the tea' },
        ],
    },
    {
        de: { ich: 'lese', du: 'liest', er: 'liest', wir: 'lesen', ihr: 'lest', sie: 'lesen' },
        enBase: 'read',
        en3rd: 'reads',
        objects: [
            { article: 'das', noun: 'Buch', en: 'the book' },
            { article: 'die', noun: 'Zeitung', en: 'the newspaper' },
            { article: 'den', noun: 'Brief', en: 'the letter' },
        ],
    },
    {
        de: { ich: 'kaufe', du: 'kaufst', er: 'kauft', wir: 'kaufen', ihr: 'kauft', sie: 'kaufen' },
        enBase: 'buy',
        en3rd: 'buys',
        objects: [
            { article: 'das', noun: 'Auto', en: 'the car' },
            { article: 'die', noun: 'Blumen', en: 'the flowers' },
            { article: 'den', noun: 'Ring', en: 'the ring' },
        ],
    },
    {
        de: { ich: 'brauche', du: 'brauchst', er: 'braucht', wir: 'brauchen', ihr: 'braucht', sie: 'brauchen' },
        enBase: 'need',
        en3rd: 'needs',
        objects: [
            { article: 'das', noun: 'Geld', en: 'the money' },
            { article: 'die', noun: 'Hilfe', en: 'help' },
            { article: 'die', noun: 'Pause', en: 'a break' },
        ],
    },
    {
        de: { ich: 'liebe', du: 'liebst', er: 'liebt', wir: 'lieben', ihr: 'liebt', sie: 'lieben' },
        enBase: 'love',
        en3rd: 'loves',
        objects: [
            { article: 'die', noun: 'Stadt', en: 'the city' },
            { article: 'die', noun: 'Musik', en: 'the music' },
            { article: 'das', noun: 'Leben', en: 'life' },
        ],
    },
    {
        de: { ich: 'suche', du: 'suchst', er: 'sucht', wir: 'suchen', ihr: 'sucht', sie: 'suchen' },
        enBase: 'look for',
        en3rd: 'looks for',
        objects: [
            { article: 'den', noun: 'Schlüssel', en: 'the key' },
            { article: 'die', noun: 'Adresse', en: 'the address' },
            { article: 'das', noun: 'Büro', en: 'the office' },
        ],
    },
    {
        de: { ich: 'mache', du: 'machst', er: 'macht', wir: 'machen', ihr: 'macht', sie: 'machen' },
        enBase: 'make',
        en3rd: 'makes',
        objects: [
            { article: 'das', noun: 'Essen', en: 'the food' },
            { article: 'den', noun: 'Kuchen', en: 'the cake' },
            { article: 'den', noun: 'Fehler', en: 'a mistake' },
        ],
    },
];

export interface GeneratedSentence {
    en: string;
    subject: string;
    verb: string;
    object: string;
    subjectOptions: string[];
    verbOptions: string[];
    objectOptions: string[];
}

const SUBJECT_OPTIONS = Array.from(new Set(SUBJECTS.map((s) => s.de)));

const BUCKET_ORDER: ConjugationBucket[] = ['ich', 'du', 'er', 'wir', 'ihr', 'sie'];

export const SENTENCES: GeneratedSentence[] = VERBS.flatMap((verb) => {
    const verbOptions = Array.from(new Set(BUCKET_ORDER.map((bucket) => verb.de[bucket])));

    return verb.objects.flatMap((object) => {
        const objectOptions = ARTICLE_OPTIONS.map((article) => `${article} ${object.noun}`);

        return SUBJECTS.map((subject) => {
            const verbEn = subject.thirdPerson ? verb.en3rd : verb.enBase;
            const subjectEn = subject.en.charAt(0).toUpperCase() + subject.en.slice(1);
            return {
                en: `${subjectEn} ${verbEn} ${object.en}`,
                subject: subject.de,
                verb: verb.de[subject.bucket],
                object: `${object.article} ${object.noun}`,
                subjectOptions: SUBJECT_OPTIONS,
                verbOptions,
                objectOptions,
            };
        });
    });
});
