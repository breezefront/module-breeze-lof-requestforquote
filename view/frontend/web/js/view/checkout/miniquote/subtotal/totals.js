(function () {
    'use strict';

    $.view('lofMiniquoteSubtotalTotals', {
        component: 'Lof_RequestForQuote/js/view/checkout/miniquote/subtotal/totals',
        displaySubtotal: ko.observable(true),

        create: function () {
            this.quote = $.customerData.get('quote');
        }
    });
})();
