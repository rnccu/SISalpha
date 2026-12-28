import SafariServices
import UIKit
import WebKit

/// 登入 iNCCU 與使用校內服務的 App 內瀏覽器。
///
/// 登入頁和服務都用 `WKWebsiteDataStore.default()`，共用同一份 Cookie，登入一次就能連續開各項服務。
/// 不注入任何 JavaScript，也不讀取頁面內容；帳號密碼只存在學校的頁面裡。
final class InccuBrowserViewController: UIViewController {
    var onSession: ((Bool) -> Void)?

    private let startURL: URL
    private let loginOnly: Bool
    private var flow: InccuLoginFlow

    /// 第一個是主畫面，後面是網站用 window.open 開的視窗
    private var webViews: [WKWebView] = []
    private var current: WKWebView? { webViews.last }
    private var observations: [NSKeyValueObservation] = []
    private var downloads: [ObjectIdentifier: URL] = [:]

    private let hostLabel = UILabel()
    private let progress = UIProgressView(progressViewStyle: .bar)
    private lazy var backItem = item("chevron.backward", "上一頁", #selector(goBack))
    private lazy var forwardItem = item("chevron.forward", "下一頁", #selector(goForward))
    private lazy var reloadItem = item("arrow.clockwise", "重新載入", #selector(reload))

    init(url: URL, title: String, loginOnly: Bool) {
        startURL = url
        self.loginOnly = loginOnly
        flow = InccuLoginFlow(service: loginOnly ? nil : url)
        super.init(nibName: nil, bundle: nil)
        self.title = title
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) { fatalError("init(coder:) has not been implemented") }

    // MARK: - 畫面

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .systemBackground
        setUpBars()

        let configuration = WKWebViewConfiguration()
        configuration.websiteDataStore = .default()
        push(makeWebView(configuration))
        current?.load(URLRequest(url: startURL))
    }

    private func setUpBars() {
        navigationItem.rightBarButtonItem = UIBarButtonItem(
            title: "完成", style: .done, target: self, action: #selector(close))

        // 標題下面顯示目前網域，讓學生輸入密碼前能確認是學校的網站
        let titleLabel = UILabel()
        titleLabel.text = title
        titleLabel.font = .preferredFont(forTextStyle: .headline)
        hostLabel.font = .preferredFont(forTextStyle: .caption1)
        hostLabel.textColor = .secondaryLabel
        let stack = UIStackView(arrangedSubviews: [titleLabel, hostLabel])
        stack.axis = .vertical
        stack.alignment = .center
        navigationItem.titleView = stack

        let space = UIBarButtonItem(systemItem: .flexibleSpace)
        toolbarItems = [backItem, space, forwardItem, space, reloadItem]
        navigationController?.setToolbarHidden(false, animated: false)

        // 內容不延伸到列後面，列就保持不透明
        let nav = UINavigationBarAppearance()
        nav.configureWithDefaultBackground()
        navigationItem.standardAppearance = nav
        navigationItem.scrollEdgeAppearance = nav

        progress.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(progress)
        NSLayoutConstraint.activate([
            progress.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            progress.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            progress.trailingAnchor.constraint(equalTo: view.trailingAnchor),
        ])
    }

    private func item(_ symbol: String, _ label: String, _ action: Selector) -> UIBarButtonItem {
        let item = UIBarButtonItem(image: UIImage(systemName: symbol), style: .plain, target: self, action: action)
        item.accessibilityLabel = label
        return item
    }

    private func makeWebView(_ configuration: WKWebViewConfiguration) -> WKWebView {
        let webView = WKWebView(frame: .zero, configuration: configuration)
        webView.navigationDelegate = self
        webView.uiDelegate = self
        webView.allowsBackForwardNavigationGestures = true
        #if DEBUG
        if #available(iOS 16.4, *) { webView.isInspectable = true }
        #endif
        return webView
    }

    private func push(_ webView: WKWebView) {
        webViews.append(webView)
        webView.translatesAutoresizingMaskIntoConstraints = false
        view.insertSubview(webView, belowSubview: progress)
        let safe = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            webView.topAnchor.constraint(equalTo: safe.topAnchor),
            webView.leadingAnchor.constraint(equalTo: safe.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: safe.trailingAnchor),
            webView.bottomAnchor.constraint(equalTo: safe.bottomAnchor),
        ])
        observeCurrent()
    }

    private func pop() {
        guard webViews.count > 1 else { return }
        webViews.removeLast().removeFromSuperview()
        observeCurrent()
    }

    private func observeCurrent() {
        guard let webView = current else { return }
        observations = [
            webView.observe(\.canGoBack) { [weak self] _, _ in self?.refreshBars() },
            webView.observe(\.canGoForward) { [weak self] _, _ in self?.refreshBars() },
            webView.observe(\.url) { [weak self] _, _ in self?.refreshBars() },
            webView.observe(\.estimatedProgress) { [weak self] _, _ in self?.refreshBars() },
            webView.observe(\.isLoading) { [weak self] _, _ in self?.refreshBars() },
        ]
        refreshBars()
    }

    private func refreshBars() {
        guard let webView = current else { return }
        backItem.isEnabled = webView.canGoBack || webViews.count > 1
        forwardItem.isEnabled = webView.canGoForward
        hostLabel.text = webView.url?.host ?? " "
        progress.isHidden = !webView.isLoading
        progress.progress = Float(webView.estimatedProgress)
    }

    // MARK: - 按鈕

    @objc private func close() { dismiss(animated: true) }

    @objc private func goBack() {
        if current?.canGoBack == true { current?.goBack() } else { pop() }
    }

    @objc private func goForward() { current?.goForward() }

    /// 停在 iNCCU 時重走一次服務入口，其他頁就單純重新載入
    @objc private func reload() {
        guard let webView = current else { return }
        if webView === webViews.first, webView.url.map(InccuLoginFlow.isPortal) ?? true {
            webView.load(URLRequest(url: startURL))
        } else {
            webView.reload()
        }
    }

    // MARK: - 登入流程

    private func handle(_ action: InccuLoginFlow.Action) {
        switch action {
        case .none: break
        case .loginRequired: onSession?(false)
        case .signedIn:
            onSession?(true)
            if loginOnly { close() }
        case .reopen(let service):
            onSession?(true)
            webViews.first?.load(URLRequest(url: service))
        }
    }

    /// 實機測試用：只印主機、路徑和 Cookie 名稱與效期，不印查詢字串和 Cookie 內容
    private func logForTesting(_ url: URL, _ action: InccuLoginFlow.Action) {
        #if DEBUG
        let name = Mirror(reflecting: action).children.first?.label ?? "\(action)"
        print("[iNCCU] \(url.host ?? "")\(url.path) → \(name)")
        guard action != .none else { return }
        WKWebsiteDataStore.default().httpCookieStore.getAllCookies { cookies in
            for c in cookies where c.domain.hasSuffix("nccu.edu.tw") {
                print("[iNCCU]   cookie \(c.name)（\(c.domain)）\(c.expiresDate.map { "到 \($0)" } ?? "App 關閉就失效")")
            }
        }
        #endif
    }

    // MARK: - 對話框

    /// 顯示不了對話框時回傳 false，呼叫的人要自己完成回呼，否則 WebKit 會當掉
    private func show(_ alert: UIViewController) -> Bool {
        guard viewIfLoaded?.window != nil, presentedViewController == nil,
              navigationController?.isBeingDismissed != true else { return false }
        present(alert, animated: true)
        return true
    }

    private func showMessage(_ title: String, _ message: String) {
        let alert = UIAlertController(title: title, message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "好", style: .default))
        _ = show(alert)
    }

    private func openOutside(_ url: URL) {
        switch url.scheme?.lowercased() {
        case "http", "https": _ = show(SFSafariViewController(url: url))
        case "tel", "mailto": UIApplication.shared.open(url)
        default: break
        }
    }
}

// MARK: - 導覽

extension InccuBrowserViewController: WKNavigationDelegate {
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping @MainActor (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url else { return decisionHandler(.cancel) }
        // 頁面裡的 iframe 由網站自己決定；targetFrame 是 nil 代表要開新視窗，和主畫面一樣要檢查
        if let frame = navigationAction.targetFrame, !frame.isMainFrame { return decisionHandler(.allow) }
        if navigationAction.shouldPerformDownload { return decisionHandler(.download) }

        let method = navigationAction.request.httpMethod
        if InccuLoginFlow.isAllowed(url) || url.scheme == "about" {
            if webView === webViews.first, navigationAction.targetFrame != nil {
                flow.willNavigate(to: url, method: method)
            }
            return decisionHandler(.allow)
        }

        decisionHandler(.cancel)
        if method?.uppercased() == "POST" {
            // 表單內容帶不出去，改開網址會變成空白頁，所以直接說明
            showMessage("這一步要離開政大網站", "接下來會送資料到 \(url.host ?? "其他網站")，App 裡無法繼續。請改用 Safari 登入 iNCCU 後操作。")
        } else {
            openOutside(url)
        }
    }

    func webView(_ webView: WKWebView, decidePolicyFor navigationResponse: WKNavigationResponse,
                 decisionHandler: @escaping @MainActor (WKNavigationResponsePolicy) -> Void) {
        let disposition = (navigationResponse.response as? HTTPURLResponse)?
            .value(forHTTPHeaderField: "Content-Disposition")?.lowercased() ?? ""
        decisionHandler(!navigationResponse.canShowMIMEType || disposition.hasPrefix("attachment") ? .download : .allow)
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        guard webView === webViews.first, let url = webView.url else { return }
        let action = flow.didFinish(url)
        logForTesting(url, action)
        handle(action)
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        fail(webView, error)
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        fail(webView, error)
    }

    private func fail(_ webView: WKWebView, _ error: Error) {
        let e = error as NSError
        // 使用者又點了別的連結，或是轉成下載、改在外面開啟，都不是真的失敗
        if e.domain == NSURLErrorDomain, e.code == NSURLErrorCancelled { return }
        if e.domain == "WebKitErrorDomain", e.code == 102 { return }

        if webView === webViews.first {
            let action = flow.didFail()
            if action != .none { return handle(action) }
        }
        let alert = UIAlertController(title: "無法載入頁面", message: error.localizedDescription, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "關閉", style: .cancel))
        alert.addAction(UIAlertAction(title: "重試", style: .default) { [weak self] _ in self?.reload() })
        _ = show(alert)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { webView.reload() }

    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) {
        download.delegate = self
    }

    func webView(_ webView: WKWebView, navigationResponse: WKNavigationResponse, didBecome download: WKDownload) {
        download.delegate = self
    }
}

// MARK: - 新視窗與網頁對話框（選課、退選等頁面會用到）

extension InccuBrowserViewController: WKUIDelegate {
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                 for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        // 一定要用 WebKit 給的 configuration，新視窗才會共用 Cookie 和 window.opener
        let child = makeWebView(configuration)
        push(child)
        return child
    }

    func webViewDidClose(_ webView: WKWebView) {
        if webView === current { pop() }
    }

    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping @MainActor () -> Void) {
        let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "好", style: .default) { _ in completionHandler() })
        if !show(alert) { completionHandler() }
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping @MainActor (Bool) -> Void) {
        let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "取消", style: .cancel) { _ in completionHandler(false) })
        alert.addAction(UIAlertAction(title: "確定", style: .default) { _ in completionHandler(true) })
        if !show(alert) { completionHandler(false) }
    }

    func webView(_ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String, defaultText: String?,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping @MainActor (String?) -> Void) {
        let alert = UIAlertController(title: nil, message: prompt, preferredStyle: .alert)
        alert.addTextField { $0.text = defaultText }
        alert.addAction(UIAlertAction(title: "取消", style: .cancel) { _ in completionHandler(nil) })
        alert.addAction(UIAlertAction(title: "確定", style: .default) { [weak alert] _ in
            completionHandler(alert?.textFields?.first?.text)
        })
        if !show(alert) { completionHandler(nil) }
    }
}

// MARK: - 下載（成績單、請假單等），完成後開分享選單，不留在 App 裡

extension InccuBrowserViewController: WKDownloadDelegate {
    func download(_ download: WKDownload, decideDestinationUsing response: URLResponse, suggestedFilename: String,
                  completionHandler: @escaping @MainActor (URL?) -> Void) {
        let folder = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString, isDirectory: true)
        do {
            try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        } catch {
            return completionHandler(nil)
        }
        let file = folder.appendingPathComponent((suggestedFilename as NSString).lastPathComponent)
        downloads[ObjectIdentifier(download)] = file
        completionHandler(file)
    }

    func downloadDidFinish(_ download: WKDownload) {
        guard let file = downloads.removeValue(forKey: ObjectIdentifier(download)) else { return }
        let share = UIActivityViewController(activityItems: [file], applicationActivities: nil)
        share.popoverPresentationController?.barButtonItem = reloadItem
        share.completionWithItemsHandler = { _, _, _, _ in Self.removeFolder(of: file) }
        if !show(share) { Self.removeFolder(of: file) }
    }

    func download(_ download: WKDownload, didFailWithError error: Error, resumeData: Data?) {
        if let file = downloads.removeValue(forKey: ObjectIdentifier(download)) { Self.removeFolder(of: file) }
        showMessage("下載失敗", error.localizedDescription)
    }

    private static func removeFolder(of file: URL) {
        try? FileManager.default.removeItem(at: file.deletingLastPathComponent())
    }
}
