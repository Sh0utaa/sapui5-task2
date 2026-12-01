sap.ui.define([
    "project1/controller/BaseController",
    "project1/utils/FormValidator",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], (BaseController, FormValidator, JSONModel, MessageToast, MessageBox) => {
    "use strict";

    return BaseController.extend("project1.controller.ProductsV4", {

        onInit() {
            const oModel = new JSONModel();

            oModel.setData({
                hasSelected: false
            });

            this.byId("odatav4-table").setModel(oModel, "oTableModel");
        },

        _createProductContext(oListBinding) {
            const oContext = oListBinding.create();

            // doesn't display cancelation related errors
            oContext.created().catch((oError) => {
                if(oError.canceled) return;

                console.error(oError);
            });

            return oContext;
        },

        async onCreateProduct() {
            if(this.oProductDialog === undefined || this.oProductDialog === null) {
                this.oProductDialog = await this.loadFragment({
                    name: "project1.view.fragments.ProductDialog"
                });
            }

            const oModel = this.getModel("odatav4");
            this._oCreateBinding = oModel.bindList("/Products", null, [], [], { $$updateGroupId: "productsGroup"});

            const oContext = this._createProductContext(this._oCreateBinding);

            this.oProductDialog.setModel(oModel, "product");
            this.oProductDialog.setBindingContext(oContext, "product");

            this.oProductDialog.setTitle(this.getText("addRecordTitle"));

            this.oProductDialog.open();
        },

        async onEditProduct(oEvent) {
            if(this.oProductDialog === undefined || this.oProductDialog === null) {
                this.oProductDialog = await this.loadFragment({
                    name: "project1.view.fragments.ProductDialog"
                });
            }

            const oModel = this.getModel("odatav4");
            const oContext = oEvent.getSource().getBindingContext("odatav4");

            this.oProductDialog.setTitle(this.getText("editRecordTitle"));

            this.oProductDialog.setModel(oModel, "product");
            this.oProductDialog.setBindingContext(oContext, "product");


            this.oProductDialog.open();
        },

        onProductDialogBeforeClose() {
            if (this._oCreateBinding && this._oCreateBinding.hasPendingChanges()) {
                this._oCreateBinding.resetChanges();
            }
        },

        onProductDialogAfterClose() {
            this.oProductDialog.setBindingContext(null, "product");
            this._oCreateBinding?.destroy();
            this._oCreateBinding = null;
        },

        onCancelProduct() {
            this.oProductDialog.close();
        },

        async onSaveProduct() {
            const oModel = this.getModel("odatav4");
            const oContext = this.oProductDialog.getBindingContext("product");
            const oTableBinding = this.byId("odatav4-table").getBinding("items");

            const oFormData = oContext.getObject();

            if(!FormValidator.validateFormData(oFormData, this)) return;

            try {
                await oModel.submitBatch("productsGroup");
                MessageToast.show(this.getText("productCreateSuccess"));

                oTableBinding.refresh();
            } catch (oError) {
                MessageBox.error(this.getText("productsCreateError"));
                console.error(oError);
            }

            this.onCancelProduct();
        },

        async onDeleteProduct() {
            const oTable = this.byId("odatav4-table");
            const aSelectedContexts = oTable.getSelectedContexts();

            if(aSelectedContexts.length === 0) {
                MessageBox.error(this.getText("productsDeleteNoSelection"));
                return;
            }

            try {
                await Promise.all(aSelectedContexts.map((oContext) => oContext.delete("$auto")));
                MessageToast.show(this.getText("productsDeleteSuccess"));
                oTable.removeSelections(true);
            } catch (oError) {
                MessageBox.error(this.getText("productsDeleteError"));
                console.error(oError);
            }
        },

        onSelectionChange() {
            const oTable = this.byId("odatav4-table");
            const bHasSelectedItems = oTable.getSelectedItems().length > 0;

            oTable.getModel("oTableModel").setProperty("/hasSelected", bHasSelectedItems);
        }
        
    });
});