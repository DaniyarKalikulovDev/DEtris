import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

export const COLS = 9;

// Ширина колонки с контентом: 90% экрана (по 5% полей с каждой стороны),
// но не шире потолка. На телефонах потолок недостижим — самый широкий iPhone
// имеет 440pt, и 90% от него это 396. Поэтому там всё считается ровно как
// раньше. Упирается он только на планшете, где иначе клетка поля вырастает
// с 39pt до 82pt, а поле по высоте перестаёт помещаться на экран.
const CONTENT_RATIO = 0.9;
export const MAX_CONTENT_WIDTH = 500;

// Высота, под которую подобраны все жёсткие вертикальные отступы в экранах.
const REFERENCE_HEIGHT = 852;

// Начиная с этой высоты жёсткие отступы гарантированно помещаются, и трогать
// их не нужно. Ниже — уже нет: на 667 точках (iPhone SE, и ровно такое же окно
// выдаёт iPadOS приложениям для iPhone) контент туториала налезает на кнопку.
const SAFE_PHONE_HEIGHT = 812;

// Замеры разметки поля, снятые с работающего приложения.
// Всё, что занято над игровой областью: шапка со счётом, разделитель и ряд
// с жизнями. Не зависит от устройства — размеры шрифтов и отступы фиксированы.
const BOARD_CHROME = 131;
// Всё, что занято внутри игровой области, кроме самих клеток: панель
// с предложением с её отступами и рамки доски и полосы зон.
const BOARD_FIXED = 88;

// Общий отступ шапки от безопасной зоны — одинаковый на всех экранах.
export const HEADER_TOP_GAP = 5;

export interface Metrics {
    width: number;
    height: number;
    /** Ширина колонки: поле, кнопки, панели и шапка выравниваются по ней. */
    contentWidth: number;
    /** Поле от края экрана до колонки. На телефоне это те же ~5%. */
    sideGap: number;
    /** Сторона клетки игрового поля — базовая единица размеров. */
    cellSize: number;
    /**
     * Колонка упёрлась в потолок — экран заметно шире телефонного.
     * Признак того, что по краям и снизу появился лишний простор,
     * который нужно раздавать иначе, чем на телефоне.
     */
    isWide: boolean;
    /**
     * Множитель для вертикальных отступов. На всех актуальных iPhone равен
     * единице — раскладка там остаётся прежней до пикселя. Растёт на широких
     * экранах, где иначе контент сбивается в верхнюю треть, и уменьшается
     * на низких, где жёсткие отступы перестают помещаться.
     */
    vScale: number;
}

export function getMetrics(width: number, height: number): Metrics {
    const contentWidth = Math.min(width * CONTENT_RATIO, MAX_CONTENT_WIDTH);
    const capped = width * CONTENT_RATIO > MAX_CONTENT_WIDTH;

    return {
        width,
        height,
        contentWidth,
        sideGap: (width - contentWidth) / 2,
        cellSize: (contentWidth - 4) / COLS,
        isWide: capped,
        vScale: !capped && height >= SAFE_PHONE_HEIGHT ? 1 : height / REFERENCE_HEIGHT,
    };
}

/**
 * Размер клетки для игрового поля с учётом высоты.
 *
 * Клетка квадратная, а доска — одиннадцать клеток, поэтому её высота
 * определяется шириной. В низком окне поле по ширине помещается, а по высоте
 * уже нет, и полосу зон срезает нижним краем. Поэтому берём меньшее из двух:
 * сколько позволяет ширина колонки и сколько осталось по высоте.
 *
 * Когда решает ширина — а это все актуальные iPhone и планшеты, — значения
 * возвращаются нетронутыми.
 */
export function getBoardMetrics(m: Metrics, insetTop: number, insetBottom: number, rows: number): Metrics {
    const usable = m.height - insetTop - insetBottom - BOARD_CHROME - BOARD_FIXED;
    // rows клеток доски плюс одна клетка полосы зон.
    const cellByHeight = usable / (rows + 1);
    if (cellByHeight >= m.cellSize) return m;

    const cellSize = Math.max(1, cellByHeight);
    const contentWidth = cellSize * COLS + 4;
    return {
        ...m,
        cellSize,
        contentWidth,
        sideGap: (m.width - contentWidth) / 2,
    };
}

/**
 * Размеры текущего окна. Именно хук, а не разовое чтение Dimensions:
 * в iPadOS 26 приложения для iPhone запускаются в окне изменяемого размера,
 * и значения, снятые один раз при импорте модуля, там навсегда устаревают.
 */
export function useMetrics(): Metrics {
    const { width, height } = useWindowDimensions();
    return useMemo(() => getMetrics(width, height), [width, height]);
}
