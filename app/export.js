'use strict';
// PNG, SVG, clipboard, print and workspace backup export, and workspace import.
function graphExportName() {
  return graph().name.replace(/[^\p{L}\p{N} ._-]/gu, '').trim() || 'Graph';
}
function download(blob, suffix) {
  FigureExport.download(blob, graphExportName() + suffix);
}
async function exportPng(copy) {
  try {
    $('hint').textContent = await FigureExport.savePng(plot, graphExportName() + '.png', copy);
  } catch {
    $('hint').textContent = 'PNG export failed. Use Download SVG or Print to PDF.';
  }
}
$('export').onclick=()=>buttonMenu($('export'),'Export',[
  ['Copy graph for Word',()=>exportPng(true)],['Download PNG',()=>exportPng(false)],['Download SVG',()=>download(FigureExport.vector(plot),'.svg')],['Print or save PDF',()=>window.print()],
  ['Save editable workspace',()=>download(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),'.kvasir.json')]
]);
$('import').onchange=async event=>{
  const file=event.target.files[0];event.target.value='';if(!file)return;
  try{const w=JSON.parse(await file.text());if(!M.validWorkspace(w))throw Error();
    commit(()=>{for(const g of w.graphs){const active=g.id===w.active;g.id=M.id();state.graphs.push(g);if(active)state.active=g.id;}resetTools();});
  }catch{$('hint').textContent='Could not open this workspace. Choose a Kvasir JSON backup.';}
};
