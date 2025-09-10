(function(){
    var monthTitle = document.getElementById('monthTitle');
    var dayNamesEl = document.getElementById('dayNames');
    var grid = document.getElementById('calendarGrid');
    var current = new Date();
    current.setDate(1);

    var modalEl = document.getElementById('eventModal');
    var modal = modalEl ? new bootstrap.Modal(modalEl) : null;
    var eventDateEl = document.getElementById('eventDate');
    var eventTitleEl = document.getElementById('eventTitle');
    var eventNotesEl = document.getElementById('eventNotes');
    var saveBtn = document.getElementById('saveEventBtn');
    var deleteBtn = document.getElementById('deleteEventBtn');
    var selectedDateISO = null;

    function getKey() { return 'calendarEvents'; }
    function readEvents() {
        try { return JSON.parse(localStorage.getItem(getKey())||'{}'); } catch(e){ return {}; }
    }
    function writeEvents(data) {
        localStorage.setItem(getKey(), JSON.stringify(data));
    }

    function formatMonthTitle(d){
        return d.toLocaleString(undefined, { month: 'long', year: 'numeric' });
    }

    function buildDayNames(){
        var names = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
        dayNamesEl.innerHTML = '';
        names.forEach(function(n){
            var div = document.createElement('div');
            div.className = 'day-name';
            div.textContent = n;
            dayNamesEl.appendChild(div);
        });
    }

    function daysInMonth(year, month){ return new Date(year, month+1, 0).getDate(); }

    function render(){
        monthTitle.textContent = formatMonthTitle(current);
        grid.innerHTML='';
        var year = current.getFullYear();
        var month = current.getMonth();
        var firstDay = new Date(year, month, 1).getDay();
        var total = daysInMonth(year, month);
        var events = readEvents();

        for (var i=0;i<firstDay;i++){
            var pad = document.createElement('div');
            pad.className = 'day-cell';
            pad.style.visibility = 'hidden';
            grid.appendChild(pad);
        }

        var todayISO = new Date().toISOString().slice(0,10);
        for (var d=1; d<=total; d++){
            var cell = document.createElement('div');
            cell.className = 'day-cell';
            var dateEl = document.createElement('div');
            dateEl.className = 'date';
            dateEl.textContent = d;
            cell.appendChild(dateEl);
            var iso = new Date(year, month, d).toISOString().slice(0,10);
            if (iso === todayISO) cell.classList.add('today');

            var eventData = events[iso];
            if (eventData && eventData.title){
                var pill = document.createElement('div');
                pill.className = 'event-pill';
                pill.textContent = eventData.title;
                cell.appendChild(pill);
            }

            (function(isoDate){
                cell.addEventListener('click', function(){
                    selectedDateISO = isoDate;
                    if (eventDateEl) eventDateEl.value = isoDate;
                    var ev = readEvents()[isoDate] || {};
                    if (eventTitleEl) eventTitleEl.value = ev.title || '';
                    if (eventNotesEl) eventNotesEl.value = ev.notes || '';
                    if (modal) modal.show();
                });
            })(iso);

            grid.appendChild(cell);
        }
    }

    function prevMonth(){ current.setMonth(current.getMonth()-1); render(); }
    function nextMonth(){ current.setMonth(current.getMonth()+1); render(); }
    function goToday(){ var t = new Date(); current = new Date(t.getFullYear(), t.getMonth(), 1); render(); }

    document.addEventListener('DOMContentLoaded', function(){
        if (!monthTitle || !grid || !dayNamesEl) return;
        buildDayNames();
        render();
        var prev = document.getElementById('prevMonth');
        var next = document.getElementById('nextMonth');
        var todayBtn = document.getElementById('todayBtn');
        if (prev) prev.addEventListener('click', prevMonth);
        if (next) next.addEventListener('click', nextMonth);
        if (todayBtn) todayBtn.addEventListener('click', goToday);

        if (saveBtn) saveBtn.addEventListener('click', function(){
            if (!selectedDateISO) return;
            var title = (eventTitleEl && eventTitleEl.value.trim()) || '';
            var notes = (eventNotesEl && eventNotesEl.value.trim()) || '';
            var all = readEvents();
            if (title){
                all[selectedDateISO] = { title: title, notes: notes };
            } else {
                delete all[selectedDateISO];
            }
            writeEvents(all);
            if (modal) modal.hide();
            render();
        });

        if (deleteBtn) deleteBtn.addEventListener('click', function(){
            if (!selectedDateISO) return;
            var all = readEvents();
            delete all[selectedDateISO];
            writeEvents(all);
            if (modal) modal.hide();
            render();
        });
    });
})();


