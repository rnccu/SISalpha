import Foundation

/// iNCCU 登入流程的判斷，只看網址與 HTTP 方法，不碰頁面內容、帳號或密碼。
/// 只依賴 Foundation，可以用 `npm run test:ios-login` 單獨測試。
struct InccuLoginFlow {
    enum Action: Equatable {
        case none
        /// 停在 iNCCU 登入頁，等學生自己登入
        case loginRequired
        /// 確定已登入
        case signedIn
        /// 已登入但沒有回到服務，要重開這個網址
        case reopen(URL)
    }

    private enum Phase { case browsing, atLogin, submitted }

    /// 要去的服務（NewMoltkeSSO 網址）；nil 表示只是要登入
    let service: URL?
    private var phase = Phase.browsing

    init(service: URL?) { self.service = service }

    /// 主畫面即將前往某個網址
    mutating func willNavigate(to url: URL, method: String?) {
        if phase == .atLogin, Self.isLoginPage(url), method?.uppercased() == "POST" { phase = .submitted }
    }

    /// 主畫面載入完成
    mutating func didFinish(_ url: URL) -> Action {
        if Self.isLoginPage(url) {
            phase = .atLogin
            return .loginRequired
        }
        switch phase {
        case .atLogin:
            // 從登入頁點去看說明等，不算登入
            return .none
        case .submitted:
            // 送出登入表單後離開登入頁＝登入成功。學校有帶 ReturnUrl 時會自己進服務；
            // 沒帶時會停在 iNCCU 的其他頁，要替學生重開剛才的服務。
            phase = .browsing
            if let service, Self.isPortal(url), !Self.isSSOPage(url) { return .reopen(service) }
            return .signedIn
        case .browsing:
            // 沒經過登入頁就進到服務（或 iNCCU 首頁），代表原本就登入著
            let arrived = service == nil ? Self.isPortal(url) : !Self.isPortal(url)
            return arrived ? .signedIn : .none
        }
    }

    /// 主畫面載入失敗。登入後的轉址若被學校的 CSP 擋下，登入其實已完成，重開服務即可。
    mutating func didFail() -> Action {
        guard phase == .submitted, let service else { return .none }
        phase = .browsing
        return .reopen(service)
    }

    // MARK: - 網址判斷

    static let portalHost = "i.nccu.edu.tw"

    static func isPortal(_ url: URL) -> Bool { url.host?.lowercased() == portalHost }

    static func isLoginPage(_ url: URL) -> Bool { isPortal(url) && url.path.lowercased() == "/login.aspx" }

    static func isSSOPage(_ url: URL) -> Bool { isPortal(url) && url.path.lowercased().hasPrefix("/sso_app/") }

    /// App 內只開政大網域的 https 頁面
    static func isAllowed(_ url: URL) -> Bool {
        guard url.scheme?.lowercased() == "https", let host = url.host?.lowercased() else { return false }
        return host == "nccu.edu.tw" || host.hasSuffix(".nccu.edu.tw")
    }
}
