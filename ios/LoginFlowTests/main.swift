// 執行：npm run test:ios-login（需要 swiftc，Mac 裝 Xcode 就有）
import Foundation

func u(_ s: String) -> URL { URL(string: s)! }
var failures = 0
func expect<T: Equatable>(_ got: T, _ want: T, _ name: String) {
    if got == want { print("ok   \(name)") } else { failures += 1; print("FAIL \(name)：得到 \(got)，應為 \(want)") }
}

let sso = u("https://i.nccu.edu.tw/sso_app/NewMoltkeSSO.aspx?sid=13&lan=zh-TW")
let login = u("https://i.nccu.edu.tw/Login.aspx")
let loginReturn = u("https://i.nccu.edu.tw/Login.aspx?ReturnUrl=%2fsso_app%2fNewMoltkeSSO.aspx%3fsid%3d13&sid=13")
let portal = u("https://i.nccu.edu.tw/Home.aspx")
let grades = u("https://webapp.nccu.edu.tw/ZE/Default.aspx")

do {
    var f = InccuLoginFlow(service: sso)
    f.willNavigate(to: sso, method: "GET")
    expect(f.didFinish(grades), .signedIn, "還登入著：直接進服務")
}
do {
    var f = InccuLoginFlow(service: sso)
    expect(f.didFinish(loginReturn), .loginRequired, "未登入：停在登入頁")
    f.willNavigate(to: loginReturn, method: "POST")
    f.willNavigate(to: sso, method: "GET")
    expect(f.didFinish(grades), .signedIn, "有 ReturnUrl：登入後自己進服務，不重開")
}
do {
    var f = InccuLoginFlow(service: sso)
    _ = f.didFinish(login)
    f.willNavigate(to: login, method: "POST")
    expect(f.didFinish(portal), .reopen(sso), "沒有 ReturnUrl：停在 iNCCU 首頁就重開服務")
    expect(f.didFinish(portal), .none, "不會重複重開")
}
do {
    var f = InccuLoginFlow(service: sso)
    _ = f.didFinish(loginReturn)
    f.willNavigate(to: loginReturn, method: "POST")
    expect(f.didFinish(sso), .signedIn, "SSO 中繼頁載入完成：讓它自己繼續")
}
do {
    var f = InccuLoginFlow(service: sso)
    _ = f.didFinish(login)
    f.willNavigate(to: login, method: "POST")
    expect(f.didFinish(login), .loginRequired, "密碼錯誤或切換語言：留在登入頁")
    f.willNavigate(to: login, method: "post")
    expect(f.didFinish(portal), .reopen(sso), "第二次登入成功")
}
do {
    var f = InccuLoginFlow(service: sso)
    _ = f.didFinish(login)
    f.willNavigate(to: u("https://cc.nccu.edu.tw/p/426-1001-75.php"), method: "GET")
    expect(f.didFinish(u("https://cc.nccu.edu.tw/p/426-1001-75.php")), .none, "看「無法登入」說明不算登入")
    expect(f.didFinish(login), .loginRequired, "看完說明回到登入頁")
}
do {
    var f = InccuLoginFlow(service: sso)
    _ = f.didFinish(login)
    expect(f.didFail(), .none, "沒送出表單的失敗：不重開")
    f.willNavigate(to: login, method: "POST")
    expect(f.didFail(), .reopen(sso), "登入後轉址被擋：重開服務")
    expect(f.didFail(), .none, "重開又失敗：不循環")
}
do {
    var f = InccuLoginFlow(service: sso)
    expect(f.didFinish(grades), .signedIn, "使用中")
    expect(f.didFinish(login), .loginRequired, "使用中被登出：回到登入頁")
}
do {
    var f = InccuLoginFlow(service: nil)
    expect(f.didFinish(login), .loginRequired, "只登入：停在登入頁")
    f.willNavigate(to: login, method: "POST")
    expect(f.didFinish(portal), .signedIn, "只登入：成功")
    var g = InccuLoginFlow(service: nil)
    expect(g.didFinish(portal), .signedIn, "只登入：原本就登入著")
}

expect(InccuLoginFlow.isAllowed(u("https://webapp.nccu.edu.tw/x")), true, "允許政大子網域")
expect(InccuLoginFlow.isAllowed(u("https://nccu.edu.tw")), true, "允許政大網域")
expect(InccuLoginFlow.isAllowed(u("https://evilnccu.edu.tw")), false, "擋相似網域")
expect(InccuLoginFlow.isAllowed(u("https://nccu.edu.tw.evil.com")), false, "擋偽裝網域")
expect(InccuLoginFlow.isAllowed(u("https://nccu.edu.tw@evil.com/")), false, "擋帳號欄偽裝")
expect(InccuLoginFlow.isAllowed(u("http://i.nccu.edu.tw")), false, "擋 http")
expect(InccuLoginFlow.isLoginPage(u("https://webapp.nccu.edu.tw/Login.aspx")), false, "別站的 Login.aspx 不算")

print(failures == 0 ? "全部通過" : "\(failures) 項失敗")
exit(failures == 0 ? 0 : 1)
