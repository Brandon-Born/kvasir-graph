// Offline SVG and 2× PNG export shared by the graph and matrix editors.
const FigureExport = {
  download(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  },

  vector(svg) {
    const figure = svg.cloneNode(true);
    figure.querySelectorAll('.editor-only').forEach(el => el.remove());
    figure.removeAttribute('class');
    const {width, height} = svg.viewBox.baseVal;
    figure.setAttribute('width', width);
    figure.setAttribute('height', height);
    return new Blob([new XMLSerializer().serializeToString(figure)], {type: 'image/svg+xml;charset=utf-8'});
  },

  async png(svg) {
    const url = URL.createObjectURL(this.vector(svg));
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth * 2;
      canvas.height = img.naturalHeight * 2;
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      return await new Promise((resolve, reject) =>
        canvas.toBlob(blob => blob ? resolve(blob) : reject(Error('PNG conversion failed')), 'image/png'));
    } finally {
      URL.revokeObjectURL(url);
    }
  },

  async savePng(svg, filename, copy) {
    const png = this.png(svg);
    if (copy && navigator.clipboard?.write && window.ClipboardItem) {
      try {
        await navigator.clipboard.write([new ClipboardItem({'image/png': png})]);
        return 'Copied. Paste into Word.';
      } catch { /* Use a downloadable image when clipboard access is unavailable. */ }
    }
    this.download(await png, filename);
    return copy ? 'Clipboard unavailable. Saved a PNG for Word.' : 'PNG exported.';
  }
};
