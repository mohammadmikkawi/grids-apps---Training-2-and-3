import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:clinic_booking_app/main.dart' as app;

void main() {
  testWidgets('app starts and displays clinic booking title', (tester) async {
    // Mock local preferences for the web/demo repository in widget tests.
    SharedPreferences.setMockInitialValues({});
    await app.main();
    await tester.pumpAndSettle();
    expect(find.text('Clinic Booking'), findsWidgets);
  });
}
