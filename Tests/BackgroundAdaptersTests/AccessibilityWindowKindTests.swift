import ApplicationServices
import BackgroundAdapters
import SwitcherCore
import Testing

@Test func aWindowWithTheStandardSubroleIsStandard() {
    #expect(WindowKind(accessibilityRole: kAXWindowRole, subrole: kAXStandardWindowSubrole) == .standard)
}

@Test func aWindowWithTheDialogSubroleIsADialog() {
    #expect(WindowKind(accessibilityRole: kAXWindowRole, subrole: kAXDialogSubrole) == .dialog)
}

@Test(
    arguments: [
        (role: kAXWindowRole, subrole: "AXUnknown"),
        (role: kAXWindowRole, subrole: nil),
        (role: kAXScrollAreaRole, subrole: nil),
        (role: kAXHelpTagRole, subrole: nil),
    ] as [(role: String, subrole: String?)])
func otherSubrolesAndElementsThatAreNotWindowsAreOther(role: String, subrole: String?) {
    #expect(WindowKind(accessibilityRole: role, subrole: subrole) == .other)
}

@Test func anElementAccessibilityGivesNoRoleIsOther() {
    #expect(WindowKind(accessibilityRole: nil, subrole: kAXStandardWindowSubrole) == .other)
}
