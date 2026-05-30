Vue.component('app-modal', {
    props: ['show', 'title', 'message'],
    template: '#app-modal-template',
    methods: {
        close: function () {
            this.$emit('close');
        },
        confirm: function () {
            this.$emit('confirm');
        }
    }
});
