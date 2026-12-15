// Temporada navideña: del 1 de diciembre al 6 de enero (Día de Reyes), se activa sola cada año.
// Para probarla fuera de fecha: agrega ?navidad=1 a la dirección (o ?navidad=0 para apagarla).
export function esNavidad(fecha = new Date()) {
    try {
        const forzar = new URLSearchParams(window.location.search).get('navidad');
        if (forzar === '1') return true;
        if (forzar === '0') return false;
    } catch { /* sin window */ }
    const mes = fecha.getMonth();          // 0 = enero, 11 = diciembre
    return mes === 11 || (mes === 0 && fecha.getDate() <= 6);
}
