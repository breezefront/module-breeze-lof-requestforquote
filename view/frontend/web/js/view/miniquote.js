(function () {
    'use strict';

    $.view('miniquote', {
        component: 'Lof_RequestForQuote/js/view/miniquote',
        quote: {},
        submitQuoteUrl: window.quotation?.submitQuoteUrl,
        maxItemsToDisplay: window.quotation?.miniquoteMaxItemsVisible,
        isLoading: ko.observable(false),
        addToQuoteCalls: 0,
        miniquoteSelector: '[data-block="miniquote"]',

        create: function () {
            var self = this,
                quoteData = $.customerData.get('quote');

            this.update(quoteData());

            this.quoteSubscription = quoteData.subscribe(function (updatedQuote) {
                self.addToQuoteCalls = Math.max(0, self.addToQuoteCalls - 1);
                self.isLoading(self.addToQuoteCalls > 0);
                self.update(updatedQuote);
                self.initSidebar();
            });

            this.miniquote()
                .on('dropdownDialog:open', function () {
                    self.initSidebar();
                })
                .on('contentLoading', function () {
                    self.addToQuoteCalls++;
                    self.isLoading(true);
                })
                .on('contentSkipped', function () {
                    self.addToQuoteCalls = Math.max(0, self.addToQuoteCalls - 1);
                    self.isLoading(self.addToQuoteCalls > 0);
                });

            // Lof always reloads quote section on page load (it's not invalidated by all quote actions)
            this.addToQuoteCalls++;
            this.isLoading(true);
            $.customerData.reload(['quote'], false);
        },

        destroy: function () {
            this.quoteSubscription.dispose();
            this._super();
        },

        miniquote: function () {
            return $(this.miniquoteSelector);
        },

        initSidebar: function () {
            var miniquote = this.miniquote(),
                sidebar = miniquote.sidebar('instance');

            miniquote.trigger('contentUpdated');

            if (sidebar) {
                return sidebar.update();
            }

            miniquote.sidebar(this.getSidebarSettings());
        },

        getSidebarSettings: function () {
            return {
                url: {
                    checkout: window.quotation.submitQuoteUrl,
                    update: window.quotation.updateItemQtyUrl,
                    remove: window.quotation.removeItemUrl,
                    loginUrl: window.quotation.customerLoginUrl,
                    isRedirectRequired: window.quotation.isRedirectRequired
                },
                button: {
                    checkout: '#top-quote-btn-sumit',
                    remove: '#mini-quote .action.delete',
                    close: '#btn-miniquote-close'
                },
                minicart: {
                    list: '#mini-quote',
                    content: '#miniquote-content-wrapper',
                    qty: 'div.items-total',
                    subtotal: 'div.subtotal span.price',
                    maxItemsVisible: window.quotation.miniquoteMaxItemsVisible
                },
                item: {
                    qty: '.quote-item-qty',
                    button: '.update-quote-item'
                },
                confirmMessage: $.__('Are you sure you would like to remove this item from your quote list?')
            };
        },

        closeMiniquote: function () {
            this.miniquote().find('[data-role="dropdownDialog"]').dropdownDialog('close');
        },

        /**
         * @param {String} productType
         * @return {String}
         */
        getItemRenderer: function (productType) {
            return this.itemRenderer?.[productType] || 'defaultRenderer';
        },

        /**
         * @param {Object} updatedQuote
         */
        update: function (updatedQuote) {
            _.each(updatedQuote, function (value, key) {
                if (!this.quote.hasOwnProperty(key)) {
                    this.quote[key] = ko.observable();
                }
                this.quote[key](value);
            }, this);
        },

        /**
         * @param {String} name
         * @return {*}
         */
        getQuoteParam: function (name) {
            if (!_.isUndefined(name) && !this.quote.hasOwnProperty(name)) {
                this.quote[name] = ko.observable();
            }

            return this.quote[name]();
        },

        /**
         * @return {Array}
         */
        getQuoteItems: function () {
            return this.getQuoteParam('items') || [];
        }
    });
})();
