(function(){
  W360.util={
    badge:function(value){
      const v=String(value||'').toLowerCase();
      const cls=['approved','active','published','paid','completed','present','selected','hired','open'].includes(v)?'green':['pending','pending approval','probation','interview scheduled','under review','late','on leave'].includes(v)?'amber':['rejected','inactive','terminated','absent','suspended','closed','resigned'].includes(v)?'red':'blue';
      return '<span class="badge '+cls+'">'+W360.escape(value)+'</span>';
    },
    table:function(headers,rows){return '<div class="table-wrap"><table><thead><tr>'+headers.map(h=>'<th>'+W360.escape(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';},
    initials:function(o){return ((o.firstName||o.name||'U')[0]+((o.lastName||'').trim()[0]||'')).toUpperCase();},
    date:function(v){if(!v)return '-';const d=new Date(v+'T00:00:00');return isNaN(d)?W360.escape(v):d.toLocaleDateRange?d.toLocaleDateRange():d.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});}
  };
})();
