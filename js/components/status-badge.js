Vue.component('status-badge', {
    props: ['status', 'catatanHtml'],
    template: '#status-badge-template',
    computed: {
        badgeClass: function () {
            if (this.status === 'Aman') {
                return 'badge badge-success';
            }
            if (this.status === 'Menipis') {
                return 'badge badge-warning';
            }
            return 'badge badge-danger';
        }
    }
});
