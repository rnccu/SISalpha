import Capacitor
import UIKit
import WebKit

/// 給網頁端用的 `InccuBrowser`（見 src/native.ts）。
/// 事件：`session`（signedIn: Bool）。
@objc(InccuBrowserPlugin)
class InccuBrowserPlugin: CAPPlugin, CAPBridgedPlugin {
    let identifier = "InccuBrowserPlugin"
    let jsName = "InccuBrowser"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "open", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "clearSession", returnType: CAPPluginReturnPromise),
    ]

    /// url：iNCCU 網址；title：顯示名稱；loginOnly：登入完成就自動關閉
    @objc func open(_ call: CAPPluginCall) {
        guard let url = call.getString("url").flatMap(URL.init(string:)),
              InccuLoginFlow.isAllowed(url), InccuLoginFlow.isPortal(url) else {
            call.reject("只能開啟 iNCCU 的網址")
            return
        }
        let title = call.getString("title") ?? "iNCCU"
        let loginOnly = call.getBool("loginOnly") ?? false

        DispatchQueue.main.async { [weak self] in
            guard let self, let host = self.bridge?.viewController, host.presentedViewController == nil else {
                call.reject("目前無法開啟視窗")
                return
            }
            let browser = InccuBrowserViewController(url: url, title: title, loginOnly: loginOnly)
            browser.onSession = { [weak self] signedIn in
                self?.notifyListeners("session", data: ["signedIn": signedIn])
            }
            let nav = UINavigationController(rootViewController: browser)
            nav.modalPresentationStyle = .fullScreen
            host.present(nav, animated: true) { call.resolve() }
        }
    }

    /// 清掉這台裝置上政大網域的 Cookie 與網站資料，等於登出 iNCCU
    @objc func clearSession(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let store = WKWebsiteDataStore.default()
            let types = WKWebsiteDataStore.allWebsiteDataTypes()
            store.fetchDataRecords(ofTypes: types) { records in
                let nccu = records.filter { $0.displayName == "nccu.edu.tw" || $0.displayName.hasSuffix(".nccu.edu.tw") }
                store.removeData(ofTypes: types, for: nccu) { call.resolve() }
            }
        }
    }
}
