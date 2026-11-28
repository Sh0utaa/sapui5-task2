sap.ui.define([
    "project1/controller/BaseController"
], (BaseController) => {
    "use strict";

    return BaseController.extend("project1.controller.ProductsV4", {

        async showProductDialog() {
            if(this.oProductDialog === undefined || this.oProductDialog === null) {
                this.oProductDialog = await this.loadFragment({
                    name: "project1.view.fragments.ProductDialog"
                });
            }
            
            const oModel = this.getModel("odatav4");
            const oTable = this.byId("odatav4-table");
            const oBinding = oTable.getBinding("items");

            const oContext = oBinding.create();

            this.oProductDialog.setModel(oModel, "product");
            this.oProductDialog.setBindingContext(oContext, "product");

            this.oProductDialog.open();
        },

        async onProductDialogBeforeClose() {
            const oModel = this.getModel("odatav4");
            const oContext = this.oProductDialog.getBindingContext("product");

            if(oContext) {
                await oModel.resetChanges([oContext.getPath()]);
            }
        },

        onCancelProduct() {
            this.oProductDialog.close();
        }

    });
});