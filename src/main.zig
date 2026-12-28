const std = @import("std");
const runner = @import("runner");
const native_sdk = @import("native_sdk");

pub const panic = std.debug.FullPanic(native_sdk.debug.capturePanic);

const App = struct {
    env_map: *std.process.Environ.Map,

    fn app(self: *@This()) native_sdk.App {
        return .{
            .context = self,
            .name = "gratis-spreadsheet",
            .source = native_sdk.frontend.productionSource(.{ .dist = "frontend/out" }),
            .source_fn = source,
        };
    }

    fn source(context: *anyopaque) anyerror!native_sdk.WebViewSource {
        const self: *@This() = @ptrCast(@alignCast(context));
        return native_sdk.frontend.sourceFromEnv(self.env_map, .{
            .dist = "frontend/out",
            .entry = "index.html",
        });
    }
};

const dev_origins = [_][]const u8{ "zero://app", "zero://inline", "http://127.0.0.1:3000" };

pub fn main(init: std.process.Init) !void {
    var app = App{ .env_map = init.environ_map };
    try runner.runWithOptions(app.app(), .{
        .app_name = "Gratis Spreadsheet",
        .window_title = "Gratis Spreadsheet",
        .bundle_id = "nl.jasonmohabali.gratis-spreadsheet",
        .security = .{
            .navigation = .{
                .allowed_origins = &dev_origins,
                .external_links = .{
                    .action = .open_system_browser,
                    .allowed_urls = &.{ "https://github.com/Jasonmohab-ali/gratis-spreadsheet", "https://github.com/Jasonmohab-ali/gratis-spreadsheet/releases/latest" },
                },
            },
        },
    }, init);
}

test "production source points at Next static export" {
    const source = native_sdk.frontend.productionSource(.{ .dist = "frontend/out" });
    try std.testing.expectEqual(native_sdk.WebViewSourceKind.assets, source.kind);
    try std.testing.expectEqualStrings("frontend/out", source.asset_options.?.root_path);
}
