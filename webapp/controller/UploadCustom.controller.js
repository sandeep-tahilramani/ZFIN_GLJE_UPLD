sap.ui.define([
	"fin/gl/journalentry/upload/controller/BaseController",
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/routing/History",
	"fin/gl/journalentry/upload/model/formatter",
	"fin/gl/journalentry/upload/util/Constants",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/ui/core/Item",
	"sap/ui/model/Sorter",
	"sap/m/MessageToast"
], function (B, J, H, f, C, F, a, I, S, M) {
	"use strict";
	return sap.ui.controller("fin.gl.journalentry.upload.ZFIN_GLJE_UPLDExtension.controller.UploadCustom", {
		    formatter: f,
		    _oHeldDocSmartTable: undefined,
		    _oHeldDocTable: undefined,
		    _sTokenForUpload: undefined,
		    _oMessageStrip: undefined,
		    _oDownloadDialog: undefined,
		    _sBatchID: undefined,
		    _iUploadedEntriesNum: undefined,
		    _bIsInitialUpload: undefined,
		    _iNumberOfDocumentsToBeUploaded: undefined,
		    _iNumberOfDocumentsUploaded: undefined,
		    _iNumberOfDocumentsUploadedWarning: undefined,
		    _bNeedClearSelection: undefined,
		    _sDateFrom: undefined,
		    _sDateTo: undefined,
		    _oPage: undefined,
		    _bShowMsgToast: false,
		    _bShowPostMsgStrip: false,
		    _iPostEntryNum: undefined,
		    _iPostSuccessNum: undefined,
		    _iPostErrorNum: undefined,
		    _iPostWarningNum: undefined,
		    _bIgnoreWarning: false,
		    _aSelectedIndices: undefined,
		    _aMsgArrayForSinglePost: undefined,
		    _iPostTotalNum: undefined,
		    _bNotRebindInRouteMatch: false,
		    _aSelectedUnpostedEntries: undefined,
		    _iSelectedUnpostedEntriesNum: 0,
		    _aFilterOfTable: undefined,
		    _bUseOldFilter: false,
		    _bOlnyHaveWarning: undefined,
		    _bCheckMessageExpire: undefined,
		    _sMessageStripText: undefined,


		    onInit: function () {
		        B.prototype.onInit.call(this);
		        this._oHeldDocTable = this.byId(C.UploadPageHeldDocTableID);
		        this.oRouter.attachRouteMatched(this.onRouteMatched, this);
		        this._oPage = this.byId("sap.fin.gl.journalentry.upload.UploadPage");
		        this._oPage.setBusyIndicatorDelay(1);
		        this._oHeldDocSmartTable = this.byId(C.UploadPageHeldDocSmartTableID);
		        this.getView().addStyleClass(this.getOwnerComponent().getContentDensityClass());
		        this._oHeldDocSmartTable.addStyleClass("sapUiMediumMarginBeginEnd");
		        this._setTableRowCount("0");
		        var n = this.getResourceBundle().getText("uploadTableNoDataText");
		        this._oHeldDocSmartTable.setNoData(n);
		        this._oHeldDocTable.setNoData(n);
		    },
		    onBeforeRendering: function () {
		        var c = "sapUiSizeCozy", s = "sapUiSizeCompact", b = "sapUiSizeCondensed";
		        if (this._oHeldDocTable) {
		            if (jQuery(document.body).hasClass(s) || this.getOwnerComponent().getContentDensityClass() === s) {
		                this._oHeldDocTable.addStyleClass(b);
		            } else if (jQuery(document.body).hasClass(c) || this.getOwnerComponent().getContentDensityClass() === c) {
		                this._oHeldDocTable.addStyleClass(c);
		            }
		        }
		    },
		   	onRouteMatched: function (e) {
		        var p = e.getParameter("name");
		        if (p === "message") {
		            this._bNotRebindInRouteMatch = true;
		        } else if (p === "upload-external" && this._bNotRebindInRouteMatch) {
		            this._bNotRebindInRouteMatch = false;
		        } else if (p === "upload-external" && !this._bNotRebindInRouteMatch) {
		            var P = this.retrieveAppState();
		            P.done(function (A, u, n) {
		                if (A && A.customData) {
		                    var c = A.customData;
		                    this._sBatchID = c.BatchID;
		                    this._iUploadedEntriesNum = c.UploadedNumInBatch;
		                    this._sDateFrom = c.DateFrom;
		                    this._sDateTo = c.DateTo;
		                    if (c.ShowMsgStrip) {
		                        this._sMessageStripText = c.MsgStripText;
		                        this._insertMessageStrip(c.MsgStripText, c.MsgStripType);
		                    }
		                    this._restoreDatePickerValue(this._sDateFrom, this._sDateTo);
		                    this._bClearFilterStatus = true;
		                    if (this._sBatchID || this._sDateFrom || this._sDateTo) {
		                        this._oHeldDocSmartTable.rebindTable();
		                    }
		                }
		            }.bind(this));
		        }
			},
		    onShowLogButtonPressed: function (e) {
		        var p = {
		            "LogObjectId": "FIGL_UPLDGLJE",
		            "LogExternalId": "",
		            "LogObjectSubId": "",
		            "PersKey": "fin.gl.journalentry.upload.ShowLog",
		            "DateFrom": "",
		            "DateTo": ""
		        };
		        if (this._sBatchID) {
		            p.LogExternalId = this._sBatchID;
		        }
		        if (this._sDateFrom && this._sDateTo) {
		            var d = this._sDateFrom.slice(0, 10), D = this._sDateTo.slice(0, 10);
		            d = d.replace(/\-/g, "");
		            D = D.replace(/\-/g, "");
		            p.DateFrom = d;
		            p.DateTo = D;
		            p.LogExternalId = this._getBatchIDForShowLog();
		        }
		        var i = this._generateAppState();
		        this.oRouter.detachRouteMatched(this.onRouteMatched, this);
		        this.oNavigationHandler.navigate("ApplicationLog", "showList", p, i);
		    },
		    _getBatchIDForShowLog: function () {
		        var n = this._oHeldDocTable.getBinding("rows").getLength();
		        if (n === 0) {
		            return "";
		        }
		        var b = this._oHeldDocTable.getContextByIndex(0).getProperty("BatchId");
		        for (var i = 1; i < n; i++) {
		            if (this._oHeldDocTable.getContextByIndex(i) && this._oHeldDocTable.getContextByIndex(i).getProperty("BatchId") !== b) {
		                return "";
		            }
		        }
		        return b;
		    },
		    _restoreDatePickerValue: function (d, D) {
		        if (d && D) {
		            var o = new Date(d);
		            var b = new Date(D);
		            var c = this.byId("sap.fin.gl.journalentry.upload.DateFrom"), e = this.byId("sap.fin.gl.journalentry.upload.DateTo");
		            c.setDateValue(o);
		            e.setDateValue(b);
		        }
		    },
		    _addTokenToUploader: function () {
		        var d = this.getOwnerComponent().getModel();
		        var t = d.getSecurityToken();
		        var o = this.byId(C.FileUploaderID);
		        var h = new sap.ui.unified.FileUploaderParameter({
		            name: "X-CSRF-Token",
		            value: t
		        });
		        o.removeAllHeaderParameters();
		        o.addHeaderParameter(h);
		        var u = d.sServiceUrl + C.UploadEntitySet;
		        o.setUploadUrl(u);
		    },
		    onFileChange: function () {
		        this._addTokenToUploader();
		        var o = this.byId(C.FileUploaderID);
		        if (o.getValue()) {
		            this._hideMessageStrip();
		            o.upload();
		            this._oPage.setBusy(true);
		        }
		    },
		    _setTableRowCount: function (n) {
		        this._oHeldDocSmartTable.setShowRowCount(false);
		        var h = this.getResourceBundle().getText("ItemsHeader", n);
		        this._oHeldDocSmartTable.setHeader(h);
		    },
		    _updateTableRowCount: function () {
		        this._oHeldDocSmartTable.setShowRowCount(true);
		        var h = this.getResourceBundle().getText("Items");
		        this._oHeldDocSmartTable.setHeader(h);
		        this._oHeldDocSmartTable.updateTableHeaderState();
		    },
		    handleUploadComplete: function (e) {
		        var r = e.getParameters("response");
		        var R = r.responseRaw;
		        if (r.status === 201) {
		            var u = this._parseUploadedInfo(R);
		            this._sBatchID = u.BatchID;
		            this._bIsInitialUpload = u.IsInitialUpload;
		            this._iNumberOfDocumentsToBeUploaded = u.NumberOfDocumentsToBeUploaded;
		            this._iNumberOfDocumentsUploaded = u.NumberOfDocumentsUploaded;
		            this._iNumberOfDocumentsUploadedWarning = u.NumberOfDocumentsUploadedWithWarnings;
		            if (this._iNumberOfDocumentsToBeUploaded === this._iNumberOfDocumentsUploaded && this._iNumberOfDocumentsUploadedWarning === 0) {
		                this._insertMessageStrip(this.getResourceBundle().getText("AppLogMsgStrip"), "Success");
		            } else if (this._iNumberOfDocumentsToBeUploaded === this._iNumberOfDocumentsUploaded && this._iNumberOfDocumentsUploadedWarning > 0) {
		                this._insertMessageStrip(this.getResourceBundle().getText("UploadWithWarning"), "Warning");
		            } else if (this._iNumberOfDocumentsUploaded > 0 && this._iNumberOfDocumentsToBeUploaded > this._iNumberOfDocumentsUploaded) {
		                this._insertMessageStrip(this.getResourceBundle().getText("HaveBatchIDMsgStrip"), "Error");
		            } else {
		                this._insertMessageStrip(this.getResourceBundle().getText("NoBatchIDMsgStrip"), "Error");
		            }
		            this._sDateFrom = undefined;
		            this._sDateTo = undefined;
		            this._bShowMsgToast = true;
		            this._bClearFilterStatus = true;
		            this._oHeldDocSmartTable.rebindTable();
		        } else {
		            if (R === "CSRF token validation failed") {
		                this._oPage.setBusy(false);
		                sap.m.MessageBox.error(this.getResourceBundle().getText("LoginTimeOutMsg"));
		                return;
		            }
		            this._insertMessageStrip(this.getResourceBundle().getText("errorText"), "Error");
		            this._sBatchID = undefined;
		            this._iUploadedEntriesNum = undefined;
		            this._oHeldDocTable.unbindRows();
		            this._setTableRowCount("0");
		        }
		        this._oPage.setBusy(false);
		        var d = this.byId("sap.fin.gl.journalentry.upload.DateFrom"), D = this.byId("sap.fin.gl.journalentry.upload.DateTo");
		        d.setDateValue(undefined);
		        D.setDateValue(undefined);
		    },
		    _parseUploadedInfo: function (r) {
		        var t, i, b;
		        var p = {};
		        i = r.indexOf("<d:BatchInputSessionID>");
		        b = r.indexOf("</d:BatchInputSessionID>");
		        if (i !== -1 && b !== -1) {
		            t = r.slice(i + 23, b);
		            p.BatchID = t;
		        }
		        i = r.indexOf("<d:IsInitialUpload>");
		        b = r.indexOf("</d:IsInitialUpload>");
		        if (i !== -1 && b !== -1) {
		            t = r.slice(i + 19, b);
		            if (t === "false") {
		                p.IsInitialUpload = false;
		            } else {
		                p.IsInitialUpload = true;
		            }
		        }
		        i = r.indexOf("<d:NumberOfDocumentsToBeUploaded>");
		        b = r.indexOf("</d:NumberOfDocumentsToBeUploaded>");
		        if (i !== -1 && b !== -1) {
		            t = r.slice(i + 33, b);
		            p.NumberOfDocumentsToBeUploaded = parseInt(t);
		        }
		        i = r.indexOf("<d:NumberOfDocumentsUploaded>");
		        b = r.indexOf("</d:NumberOfDocumentsUploaded>");
		        if (i !== -1 && b !== -1) {
		            t = r.slice(i + 29, b);
		            p.NumberOfDocumentsUploaded = parseInt(t);
		        }
		        i = r.indexOf("<d:NumberOfDocumentsUploadedWithWarnings>");
		        b = r.indexOf("</d:NumberOfDocumentsUploadedWithWarnings>");
		        if (i !== -1 && b !== -1) {
		            t = r.slice(i + 41, b);
		            p.NumberOfDocumentsUploadedWithWarnings = parseInt(t);
		        }
		        return p;
		    },
		    _parseUploadMessage: function (r) {
		        var x;
		        var m = [];
		        try {
		            x = jQuery.parseXML(r);
		        } catch (e) {
		            x = null;
		        }
		        if (x) {
		            var E = x.getElementsByTagName("errordetails");
		            if (E && E[0].childNodes) {
		                var b = E[0].childNodes;
		                var l = b.length;
		                for (var i = 0; i < l; i++) {
		                    var c = b[i].getElementsByTagName("code")[0].textContent;
		                    var s = b[i].getElementsByTagName("message")[0].textContent;
		                    var d = b[i].getElementsByTagName("severity")[0].textContent;
		                    if (c === "FDC_POSTING_001/126" || c === "FDC_POSTING_001/136") {
		                        if (c === "FDC_POSTING_001/126") {
		                            this._bIsInitialUpload = true;
		                        } else if (c === "FDC_POSTING_001/136") {
		                            this._bIsInitialUpload = false;
		                        }
		                        var g = s.match(/\$[a-zA-Z0-9]*/gi);
		                        for (var j = 0; j < g.length; j++) {
		                            if (g[j].length === 12) {
		                                this._sBatchID = g[j];
		                            }
		                        }
		                    }
		                    if (c !== "FDC_POSTING_001/126" && c !== "/IWBEP/CX_MGW_BUSI_EXCEPTION" && c !== "FDC_POSTING_001/136" && (d === "error" || d === "warning")) {
		                        if (d === "error") {
		                            this._bOlnyHaveWarning = false;
		                        }
		                        s = this._catenateErrorMsg(b[i].getElementsByTagName("target")[0].textContent, s);
		                        var D = {
		                            ErrorMessage: s,
		                            MessageType: d
		                        };
		                        m.push(D);
		                    }
		                }
		            }
		        }
		        return m;
		    },
		    onTemporaryIDLinkPress: function (e) {
		        this._oPage.setBusy(true);
		        var c = e.getSource().getBindingContext();
		        var s = c.getProperty("ParentDraftKey");
		        this._jumpToPostingApp(s);
		    },
		    _jumpToPostingApp: function (c) {
		        var t = this;
		        var s = jQuery.proxy(function (r) {
		            if (r.HoldDocumentRestore) {
		                var T = r.HoldDocumentRestore.TmpId;
		                var b = r.HoldDocumentRestore.TmpIdType;
		                var p = {
		                    "TmpId": T,
		                    "TmpIdType": b,
		                    "HeldDocGUID": c,
		                    "Origin": "UploadingWorklist"
		                };
		                var i = this._generateAppState();
		                this.oRouter.detachRouteMatched(this.onRouteMatched, this);
		                this.oNavigationHandler.navigate("AccountingDocument", "postGLDocument", p, i);
		            }
		        }, this);
		        var e = jQuery.proxy(function (E) {
		            t._oPage.setBusy(false);
		        }, this);
		        this._getDraftIdOfHeldDoc(c, s, e);
		    },
		    _generateAppState: function () {
		        var m = {};
		        var b, s = "", c = "";
		        if (this._oMessageStrip && this._oMessageStrip.getVisible()) {
		            b = true;
		            s = this._oMessageStrip.getText();
		            c = this._oMessageStrip.getType();
		        } else {
		            b = false;
		        }
		        var o = {
		            BatchID: this._sBatchID,
		            UploadedNumInBatch: this._iUploadedEntriesNum,
		            DateFrom: this._sDateFrom,
		            DateTo: this._sDateTo,
		            MsgModel: m,
		            ShowMsgStrip: b,
		            MsgStripText: s,
		            MsgStripType: c
		        };
		        var i = { customData: o };
		        return i;
		    },
		    _getDraftIdOfHeldDoc: function (c, s, e) {
		        this.getView().getModel().callFunction("/HoldDocumentRestore", {
		            method: "POST",
		            urlParameters: {
		                TmpId: "",
		                TmpIdType: "",
		                HoldDocumentGuid: c
		            },
		            success: s,
		            error: e
		        });
		    },
		    _getUnpostedEntries: function (s) {
		        this._aSelectedUnpostedEntries = [];
		        var p = 0;
		        for (var i = 0; i < s.length; i++) {
		            var b = s[i];
		            var c = this._oHeldDocTable.getContextByIndex(b);
		            if (c) {
		                if (c.getProperty("TemporaryId") !== "") {
		                    this._aSelectedUnpostedEntries.push(b);
		                } else {
		                    p++;
		                }
		            }
		        }
		        return p;
		    },
		    _changeSelectedPostedEntryNum: function (b) {
		        var i;
		        if (this._oHeldDocTable.isIndexSelected(b[0])) {
		            for (i = 0; i < b.length; i++) {
		                if (this._oHeldDocTable.getContextByIndex(b[i]) && this._oHeldDocTable.getContextByIndex(b[i]).getProperty("TemporaryId") !== "") {
		                    this._iSelectedUnpostedEntriesNum++;
		                }
		            }
		        } else {
		            for (i = 0; i < b.length; i++) {
		                if (this._oHeldDocTable.getContextByIndex(b[i]) && this._oHeldDocTable.getContextByIndex(b[i]).getProperty("TemporaryId") !== "") {
		                    this._iSelectedUnpostedEntriesNum--;
		                }
		            }
		        }
		    },
		    onRowSelectionChange: function (e) {
		        var i = e.getParameter("rowIndex");
		        if (this._oHeldDocTable && i === -1) {
		            this._iSelectedUnpostedEntriesNum = this._oHeldDocTable.getSelectedIndices().length;
		        } else if (this._oHeldDocTable) {
		            var b = e.getParameter("rowIndices");
		            this._changeSelectedPostedEntryNum(b);
		        }
		        var u = this.getView().getModel("ui");
		        if (this._iSelectedUnpostedEntriesNum > 0) {
		            u.setProperty("/postBtnEnabled", true);
		        } else {
		            u.setProperty("/postBtnEnabled", false);
		        }
		    },
		    onPostPressed: function () {
		        this._hideMessageStrip();
		        var i = this._oHeldDocTable.getSelectedIndices();
		        this._aSelectedIndices = i;
		        var p = this._getUnpostedEntries(i);
		        if (p > 0) {
		            sap.m.MessageBox.information(this.getResourceBundle().getText("messageSkipPostedItems"));
		        }
		        this._iPostEntryNum = this._aSelectedUnpostedEntries.length;
		        this._bIgnoreWarning = false;
		        if (this._sBatchID && this._checkIfWholeBatchIsSelected()) {
		            this._oPage.setBusy(true);
		            this._postThroughBatchID();
		        } else {
		            this._oPage.setBusy(true);
		            this._postSelectedHeldDocuments(this._aSelectedUnpostedEntries);
		        }
		    },
		    _IgnoreWarningPost: function () {
		        this._hideMessageStrip();
		        this._bIgnoreWarning = true;
		        this._iPostEntryNum = this._iPostEntryNum - this._iPostSuccessNum;
		        if (this._sBatchID && this._checkIfWholeBatchIsSelected()) {
		            this._oPage.setBusy(true);
		            this._postThroughBatchID();
		        } else {
		            this._oPage.setBusy(true);
		            this._postSelectedHeldDocuments(this._aSelectedUnpostedEntries);
		        }
		    },
		    _checkIfWholeBatchIsSelected: function () {
		        if (this._aSelectedIndices.length === this._oHeldDocTable.getBinding("rows").getLength()) {
		            return true;
		        }
		        var A = true;
		        for (var i = 0; i < this._iUploadedEntriesNum; i++) {
		            if (this._oHeldDocTable.getContextByIndex(i).getProperty("TemporaryId") !== "") {
		                if (!this._oHeldDocTable.isIndexSelected(i)) {
		                    A = false;
		                }
		            }
		        }
		        return A;
		    },
		    _getTmpNameOfHeldDoc: function (p) {
		        var b = this._oHeldDocTable.getBinding("rows").getLength();
		        for (var i = 0; i < b; i++) {
		            var k = this._oHeldDocTable.getContextByIndex(i).getProperty("ParentDraftKey");
		            k = k.replace(/-/g, "");
		            if (k.toLocaleUpperCase() === p.toLocaleUpperCase()) {
		                var n = this._oHeldDocTable.getContextByIndex(i).getProperty("TemporaryId");
		                if (!n) {
		                    n = this._oHeldDocTable.getContextByIndex(i).getProperty("AccountingDocument");
		                }
		                return n;
		            }
		        }
		        return "";
		    },
		    _catenateErrorMsg: function (t, m) {
		        var T, i;
		        if (t && t.indexOf("HoldDocumentKey") !== -1) {
		            i = t.indexOf("HoldDocumentKey");
		            var p = t.slice(i + 17, i + 49);
		            T = this._getTmpNameOfHeldDoc(p);
		            if (T) {
		                T += ": ";
		            }
		            T += m;
		        } else if (t && t.indexOf("TemporaryID") !== -1) {
		            i = t.indexOf("TemporaryID");
		            var l = t.length;
		            T = t.slice(i + 13, l - 2);
		            if (T.length === 3) {
		                T = this.getResourceBundle().getText("DocumentSequence") + " " + T;
		            }
		            T += ": " + m;
		        } else {
		            T = m;
		        }
		        return T;
		    },
		    _postThroughBatchID: function () {
		        if (this._sBatchID) {
		            var b = this._sBatchID;
		            var p = jQuery.proxy(function (d, r) {
		                if (d.HoldDocumentPost && d.HoldDocumentPost.NumberOfPostedAcctgDocs) {
		                    this._iPostSuccessNum = parseInt(d.HoldDocumentPost.NumberOfPostedAcctgDocs);
		                    this._iPostErrorNum = parseInt(d.HoldDocumentPost.NumberOfAcctgDocsWithErrors);
		                    this._iPostWarningNum = parseInt(d.HoldDocumentPost.NumberOfAcctgDocsWithWarnings);
		                }
		                this._bUseOldFilter = true;
		                this._bShowPostMsgStrip = true;
		                this._oHeldDocSmartTable.rebindTable();
		                this._showPostFinishInfoMsgBox();
		                this._bIsInitialUpload = false;
		                this._bNeedClearSelection = true;
		                this._oPage.setBusy(false);
		            }, this);
		            var P = jQuery.proxy(function (e) {
		                this._oPage.setBusy(false);
		            }, this);
		            this.getView().getModel().callFunction("/HoldDocumentPost", {
		                method: "POST",
		                urlParameters: {
		                    BatchInputSession: b,
		                    IgnoreWarnings: this._bIgnoreWarning
		                },
		                success: p,
		                error: P
		            });
		        }
		    },
		    _showPostFinishInfoMsgBox: function () {
		        var n = this._iPostEntryNum.toString();
		        var N = this._iPostSuccessNum.toString();
		        var s = this._iPostErrorNum.toString();
		        var m;
		        if (this._iPostWarningNum > 0) {
		            var b = this._iPostWarningNum.toString();
		            m = this.getResourceBundle().getText("PostContainWarning", [
		                n,
		                N,
		                s,
		                b
		            ]);
		            var t = this;
		            sap.m.MessageBox.show(m, {
		                title: this.getResourceBundle().getText("Warning"),
		                icon: sap.m.MessageBox.Icon.WARNING,
		                actions: [
		                    this.getResourceBundle().getText("IgnorePost"),
		                    sap.m.MessageBox.Action.CANCEL
		                ],
		                onClose: function (A) {
		                    if (A === t.getResourceBundle().getText("IgnorePost")) {
		                        t._IgnoreWarningPost();
		                    } else if (A === sap.m.MessageBox.Action.CANCEL) {
		                        return;
		                    }
		                }
		            });
		        } else {
		            m = this.getResourceBundle().getText("PostedMsgBox", [
		                N,
		                n
		            ]);
		            if (this._iPostErrorNum > 0) {
		                m += "\n";
		                m += this.getResourceBundle().getText("PostContainError", s.toString());
		            }
		            sap.m.MessageBox.information(m);
		        }
		    },
		    _postSelectedHeldDocuments: function (i) {
		        if (i.length > 0) {
		            var b, g;
		            this._iPostTotalNum = i.length;
		            this._iPostEntryNum = i.length;
		            this._iPostSuccessNum = 0;
		            this._iPostErrorNum = 0;
		            this._iPostWarningNum = 0;
		            this._aMsgArrayForSinglePost = [];
		            for (b = 0; b < i.length; b++) {
		                var c = this._oHeldDocTable.getContextByIndex(i[b]);
		                g = "groupid" + b.toString();
		                var h = c.getProperty("ParentDraftKey");
		                this._singlePostThroughHeldGUID(h, g);
		            }
		            this._checkHeldGUIDMassPostFinish();
		        }
		    },
		    _checkHeldGUIDMassPostFinish: function () {
		        if (this._iPostTotalNum <= 0) {
		            this._bUseOldFilter = true;
		            this._bShowPostMsgStrip = true;
		            this._oHeldDocSmartTable.rebindTable();
		            this._showPostFinishInfoMsgBox();
		            this._bIsInitialUpload = false;
		            this._bNeedClearSelection = true;
		            this._oPage.setBusy(false);
		        } else {
		            jQuery.sap.delayedCall(50, this, this._checkHeldGUIDMassPostFinish);
		        }
		    },
		    _singlePostThroughHeldGUID: function (h, g) {
		        var p = {
		            HoldDocumentGUID: h,
		            IgnoreWarnings: this._bIgnoreWarning
		        };
		        var P = jQuery.proxy(function (d, r) {
		            if (d.HoldDocumentPost && d.HoldDocumentPost.NumberOfPostedAcctgDocs) {
		                var i = parseInt(d.HoldDocumentPost.NumberOfPostedAcctgDocs);
		                var c = parseInt(d.HoldDocumentPost.NumberOfAcctgDocsWithErrors);
		                var e = parseInt(d.HoldDocumentPost.NumberOfAcctgDocsWithWarnings);
		                if (i > 0 || c > 0 || e > 0) {
		                    this._iPostSuccessNum += i;
		                    this._iPostErrorNum += c;
		                    this._iPostWarningNum += e;
		                }
		            }
		            this._iPostTotalNum--;
		        }, this);
		        var b = jQuery.proxy(function (e) {
		            this._iPostTotalNum--;
		        }, this);
		        var o = this.getView().getModel().callFunction("/HoldDocumentPost", {
		            method: "POST",
		            urlParameters: p,
		            groupId: g,
		            success: P,
		            error: b
		        });
		        return o.contextCreated();
		    },
		    onBeforePopverOpens: function (e) {
		        var p = e.getParameters();
		        var i = this._generateAppState();
		        this._bNotRebindInRouteMatch = true;
		        this.oNavigationHandler.processBeforeSmartLinkPopoverOpens(p, undefined, i);
		    },
		    onNavTargetsObtained: function (e) {
		        var E = e.getParameters();
		        var n = E.actions.length;
		        var A, o;
		        for (var i = 0; i < n; i++) {
		            A = E.actions.pop();
		            if (A.getHref().indexOf("#AccountingDocument-manage?") >= 0) {
		                o = A;
		                break;
		            }
		        }
		        if (o) {
		            var c = this.getOwnerComponent();
		            var s = E.semanticObject;
		            var N = {
		                target: {
		                    semanticObject: s,
		                    action: "manage"
		                },
		                params: {
		                    "AccountingDocument": E.semanticAttributes[s],
		                    "CompanyCode": E.semanticAttributes.CompanyCode,
		                    "FiscalYear": E.semanticAttributes.FiscalYear
		                }
		            };
		            var h = sap.ushell && sap.ushell.Container && sap.ushell.Container.getService("CrossApplicationNavigation").hrefForExternal(N, c);
		            var l = new sap.ui.comp.navpopover.LinkData({
		                text: o.getText(),
		                href: h
		            });
		            E.actions = [l];
		        } else {
		            E.actions = undefined;
		        }
		        E.show(undefined, E.mainNavigation, E.actions);
		    },
		    onDownloadPress: function () {
		        if (!this._oDownloadDialog) {
		            this._oDownloadDialog = sap.ui.xmlfragment(this.getView().getId(), C.DownloadDialogFragmentID, this);
		            this.getView().addDependent(this._oDownloadDialog);
		        }
		        this._oDownloadDialog.open();
		    },
		    handleDownloadPress: function () {
		        var t = [
		            "XLSX",
		            "CSVC",
		            "CSVS"
		        ];
		        var r = this.byId(C.DownloadRadioButtonGroupID);
		        var s = r.getSelectedIndex();
		        var b = t[s];
		        var l = this.byId(C.DownloadLanguageDropdownID);
		        var L = l.getSelectedKey();
		        if (!L) {
		            L = sap.ui.getCore().getConfiguration().getLocale().getLanguage();
		        }
		        var d = this.getOwnerComponent().getModel();
		        var c = d.sServiceUrl;
		        var D = c + "/FilesContentForDownload(IsTemplate=1,Mimetype='" + b + "')/$value?$filter=Language eq '" + L + "' and FileName eq 'JournalEntry_Template.";
		        if (s > 0) {
		            b = b.toLocaleLowerCase().slice(0, 3);
		        }
		        D = D + b + "'";
		        window.open(D);
		        this._oDownloadDialog.close();
		    },
		    onDownloadCancelPressed: function () {
		        this._oDownloadDialog.close();
		    },
		    _hideMessageStrip: function () {
		        if (this._oMessageStrip) {
		            this._oMessageStrip.setVisible(false);
		        }
		    },
		    _insertMessageStrip: function (m, s) {
		        var v = this.byId("sap.fin.gl.journalentry.upload.UploadPage.Vbox");
		        if (this._oMessageStrip) {
		            this._oMessageStrip.setText(m);
		            this._oMessageStrip.setVisible(true);
		            this._oMessageStrip.setType(s);
		        } else {
		            var l = this.getResourceBundle().getText("ShowLog");
		            this._oMessageStrip = new sap.m.MessageStrip({
		                text: m,
		                type: s,
		                showIcon: true,
		                showCloseButton: true,
		                visible: true,
		                link: new sap.m.Link({
		                    text: l,
		                    press: jQuery.proxy(this.fnShowErrorList, this)
		                })
		            });
		        }
		        if (v) {
		            v.insertItem(this._oMessageStrip, 1);
		        }
		    },
		    fnShowErrorList: function () {
		        this.onShowLogButtonPressed();
		    },
		    _showMessageList: function () {
		        this.getRouter().navTo("message");
		    },
		    onSmartTableInitialise: function (e) {
		        var c = this._oHeldDocTable.getColumns();
		        var l = c.length;
		        if (c.length === 8) {
		            c[l - 1].setWidth("16%");
		            c[l - 2].setWidth("10%");
		            c[l - 3].setWidth("8%");
		            c[l - 4].setWidth("18%");
		        }
		    },
		    _checkDateFormat: function () {
		        var d = this.byId("sap.fin.gl.journalentry.upload.DateFrom"), D = this.byId("sap.fin.gl.journalentry.upload.DateTo");
		        var s = d.getValue(), b = D.getValue();
		        var c = s.split("."), e = b.split(".");
		        var i = parseInt(c[0]), m = parseInt(c[1]), y = parseInt(c[2]);
		        var g = parseInt(e[0]), h = parseInt(e[1]), Y = parseInt(e[2]);
		        var j = false;
		        if (s.length === 10 && (i > 0 && i <= 31) && (m > 0 && m <= 12) && (y > 0 && y < 9999)) {
		            d.setValueState("None");
		        } else {
		            d.setValueState("Error");
		            j = true;
		        }
		        if (b.length === 10 && (g > 0 && g <= 31) && (h > 0 && h <= 12) && (Y > 0 && Y < 9999)) {
		            D.setValueState("None");
		        } else {
		            D.setValueState("Error");
		            j = true;
		        }
		        if (j) {
		            this.byId("sap.fin.gl.journalentry.upload.button.searchByDate").setEnabled(false);
		        } else {
		            this.byId("sap.fin.gl.journalentry.upload.button.searchByDate").setEnabled(true);
		        }
		    },
		    handleFromDateChange: function () {
		        var d = this.byId("sap.fin.gl.journalentry.upload.DateFrom"), D = this.byId("sap.fin.gl.journalentry.upload.DateTo");
		        var o = d.getDateValue();
		        var b = D.getDateValue();
		        if (!b || o > b) {
		            b = o;
		            D.setDateValue(b);
		        }
		        D.setMinDate(o);
		        this._checkDateFormat();
		    },
		    handleToDateChange: function () {
		        this._checkDateFormat();
		    },
		    onSearchByDate: function () {
		        var d = this.byId("sap.fin.gl.journalentry.upload.DateFrom"), D = this.byId("sap.fin.gl.journalentry.upload.DateTo");
		        var o = d.getDateValue();
		        var b = D.getDateValue();
		        if (o || b) {
		            if (!o && b) {
		                o = b;
		                o.setHours(0);
		                o.setMinutes(0);
		                o.setSeconds(0);
		                d.setDateValue(o);
		                this._sDateFrom = o.toJSON();
		                b.setHours(23);
		                b.setMinutes(59);
		                b.setSeconds(59);
		                this._sDateTo = b.toJSON();
		            } else if (!b && o) {
		                o.setHours(0);
		                o.setMinutes(0);
		                o.setSeconds(0);
		                this._sDateFrom = o.toJSON();
		                b = o;
		                b.setHours(23);
		                b.setMinutes(59);
		                b.setSeconds(59);
		                D.setDateValue(b);
		                this._sDateTo = b.toJSON();
		            } else {
		                o.setHours(0);
		                o.setMinutes(0);
		                o.setSeconds(0);
		                this._sDateFrom = o.toJSON();
		                b.setHours(23);
		                b.setMinutes(59);
		                b.setSeconds(59);
		                this._sDateTo = b.toJSON();
		            }
		            this._sBatchID = undefined;
		            this._bClearFilterStatus = true;
		            this._oHeldDocSmartTable.rebindTable();
		            this._hideMessageStrip();
		        }
		    },
		    onTableDataReceived: function (e) {
		        var p = e.getParameters();
		        var d = p.getParameters();
		        var r = d.data && d.data.results;
		        if (d && this._bShowMsgToast) {
		            var m;
		            if (this._bIsInitialUpload) {
		                var l = r.length.toString();
		                this._iUploadedEntriesNum = r.length;
		                m = this.getResourceBundle().getText("messageUploadSuccess", l);
		                M.show(m);
		            } else {
		                this._iUploadedEntriesNum = r.length;
		                m = this.getResourceBundle().getText("messageUpdatedSuccess", this._sBatchID);
		                M.show(m);
		            }
		            this._bShowMsgToast = false;
		        }
		        if (d && this._iPostEntryNum > this._iPostSuccessNum && this._bShowPostMsgStrip) {
		            this._insertMessageStrip(this.getResourceBundle().getText("HaveBatchIDMsgStrip"), "Error");
		            this._bShowPostMsgStrip = false;
		        } else if (d && this._iPostEntryNum === this._iPostSuccessNum && this._bShowPostMsgStrip) {
		            this._insertMessageStrip(this.getResourceBundle().getText("AppLogMsgStrip"), "Success");
		            this._bShowPostMsgStrip = false;
		        }
		        this._updateTableRowCount();
		        if (this._sBatchID && this._bIsInitialUpload) {
		            this._oHeldDocTable.selectAll();
		        } else if (this._bNeedClearSelection) {
		            this._oHeldDocTable.clearSelection();
		            this._bNeedClearSelection = false;
		        }
		    },
		    _resetFilterStatus: function () {
		        var c = this._oHeldDocTable.getColumns();
		        var l = c.length;
		        for (var i = 0; i < l; i++) {
		            if (c[i].getFiltered()) {
		                c[i].setFiltered(false);
		                this._oHeldDocTable.filter(c[i], null);
		            }
		        }
		    },
		    _createBatchIdDateFilter: function () {
		        var r;
		        var b = new F("BatchId", a.NE, "");
		        if (this._sBatchID) {
		            r = new F([
		                new F("BatchId", a.EQ, this._sBatchID),
		                b
		            ], true);
		        } else if (this._sDateFrom && this._sDateTo) {
		            r = new F([
		                new F("CreationDateTime", a.GE, this._sDateFrom),
		                new F("CreationDateTime", a.LE, this._sDateTo),
		                b
		            ], true);
		        } else {
		            r = b;
		        }
		        return r;
		    },
		    onBeforeRebindViewHeldDocsTable: function (e) {
		        var b = e.getParameter("bindingParams");
		        if (b) {
		            var c = false, o;
		            if (this._bClearFilterStatus === false && this._bUseOldFilter === false) {
		                c = true;
		            }
		            if (!this._aFilterOfTable) {
		                this._aFilterOfTable = [];
		            }
		            if (this._bClearFilterStatus) {
		                this._aFilterOfTable = [];
		                this._resetFilterStatus();
		                this._bClearFilterStatus = false;
		            }
		            if (this._aFilterOfTable.length === 0) {
		                o = this._createBatchIdDateFilter();
		                this._aFilterOfTable.push(o);
		                b.filters = this._aFilterOfTable;
		            }
		            if (this._bUseOldFilter) {
		                this._bUseOldFilter = false;
		                b.filters = this._aFilterOfTable;
		            } else if (c) {
		                o = this._createBatchIdDateFilter();
		                b.filters.push(o);
		                this._aFilterOfTable = b.filters;
		            }
		            if (b.sorter.length === 0) {
		                b.sorter = [new sap.ui.model.Sorter("CreationDateTime", true, false)];
		            }
		        }
		    },
		    onNavBack: function () {
		        var p = H.getInstance().getPreviousHash(), c = sap.ushell.Container.getService("CrossApplicationNavigation");
		        if (p !== undefined || !c.isInitialNavigation()) {
		            history.go(-1);
		        } else {
		            c.toExternal({ target: { shellHash: "#Shell-home" } });
		        }
		    }
	});
});