sap.ui.define([
    "project1/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], (BaseController, JSONModel, MessageToast, MessageBox) => {
    "use strict";

    return BaseController.extend("project1.controller.ProductsV4", {

        onInit() {
            const oModel = new JSONModel();

            oModel.setData({
                hasSelected: false
            });

            this.byId("odatav4-table").setModel(oModel, "oTableModel");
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