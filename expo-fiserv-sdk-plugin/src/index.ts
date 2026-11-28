import { ConfigPlugin, withDangerousMod } from "@expo/config-plugins";
import {
  existsSync,
  copyFileSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  statSync,
  readdirSync,
} from "fs";
import { join, resolve } from "path";
import { FiservSDKPluginProps } from "./types";

// ANSI color codes for terminal output
const RED = "\x1b[31m";
const GREEN = "\x1b[32m";
const YELLOW = "\x1b[33m";
const RESET = "\x1b[0m";
const BOLD = "\x1b[1m";

const logError = (message: string) => {
  console.error(`${RED}${BOLD}✗${RESET} ${RED}${message}${RESET}`);
};

const logSuccess = (message: string) => {
  console.log(`${GREEN}${BOLD}✓${RESET} ${GREEN}${message}${RESET}`);
};

const logWarning = (message: string) => {
  console.warn(`${YELLOW}${BOLD}⚠${RESET} ${YELLOW}${message}${RESET}`);
};

// Helper function to recursively copy directories
const copyDirectory = (src: string, dest: string): void => {
  if (!existsSync(dest)) {
    mkdirSync(dest, { recursive: true });
  }

  const items = readdirSync(src);

  for (const item of items) {
    const srcPath = join(src, item);
    const destPath = join(dest, item);

    if (statSync(srcPath).isDirectory()) {
      copyDirectory(srcPath, destPath);
    } else {
      copyFileSync(srcPath, destPath);
    }
  }
};

// Use consistent filenames to avoid duplication issues
const CONSISTENT_IOS_FRAMEWORK = "fiserv-qr-sdk.xcframework";
const CONSISTENT_ANDROID_AAR = "fiserv-qr-sdk.aar";

// Hardcoded paths relative to WalletSDKRN project
const getProjectRoot = () => {
  // Plugin is in WalletSDKRN/plugin/, so we need to go up one level
  return resolve(__dirname, "../..");
};

const getAndroidLibsPath = () => {
  return join(getProjectRoot(), "android", "app", "libs");
};

const getIOSAppPath = () => {
  return join(getProjectRoot(), "ios", "app");
};

const withFiservSDK: ConfigPlugin<FiservSDKPluginProps> = (
  config,
  props = {}
) => {
  // Apply iOS modifications
  config = withFiservSDKIOS(config, props);

  // Apply Android modifications
  config = withFiservSDKAndroid(config, props);

  return config;
};

const withFiservSDKIOS: ConfigPlugin<FiservSDKPluginProps> = (
  config,
  props
) => {
  return withDangerousMod(config, [
    "ios",
    async (config) => {
      const iosProjectPath = config.modRequest.platformProjectRoot;
      const targetFrameworkName = CONSISTENT_IOS_FRAMEWORK;

      // Copy Fiserv SDK framework to the iOS project
      const frameworkPath = join(iosProjectPath, targetFrameworkName);
      let fileCopied = false;

      try {
        // Use hardcoded path from WalletSDKRN/ios/app/
        const sourceFrameworksPath = getIOSAppPath();

        // Look for any .xcframework in the ios/app directory
        let sourceFrameworkPath: string | null = null;

        if (existsSync(sourceFrameworksPath)) {
          const files = readdirSync(sourceFrameworksPath);
          const xcframeworkFile = files.find((file) =>
            file.endsWith(".xcframework")
          );

          if (xcframeworkFile) {
            sourceFrameworkPath = join(sourceFrameworksPath, xcframeworkFile);
            logSuccess(`Found iOS framework: ${xcframeworkFile}`);
          }
        }

        if (!sourceFrameworkPath || !existsSync(sourceFrameworkPath)) {
          logError(`iOS Framework not found in: ${sourceFrameworksPath}`);
          logError(
            "Expected to find a .xcframework file in WalletSDKRN/ios/app/"
          );
          logError("Could not update Podfile because framework copy failed");
          return config;
        }

        // Copy the framework with consistent naming
        if (!existsSync(frameworkPath)) {
          // Check if source is a directory (like .xcframework) or a file
          if (statSync(sourceFrameworkPath).isDirectory()) {
            copyDirectory(sourceFrameworkPath, frameworkPath);
          } else {
            copyFileSync(sourceFrameworkPath, frameworkPath);
          }
          fileCopied = true;
          logSuccess(
            `iOS framework copied from WalletSDKRN/ios/app/ → ${targetFrameworkName}`
          );
        } else {
          logWarning(`iOS framework already exists: ${targetFrameworkName}`);
        }

        // Only modify Podfile if we successfully copied the file or it already exists
        const podfilePath = join(iosProjectPath, "Podfile");
        if (!existsSync(podfilePath)) {
          logError("Podfile not found, skipping iOS configuration");
          return config;
        }

        let podfileContent = readFileSync(podfilePath, "utf-8");

        // Create a local podspec for the xcframework
        const podspecPath = join(iosProjectPath, "FiservSDK.podspec");
        const podspecContent = `Pod::Spec.new do |spec|
  spec.name                  = "FiservSDK"
  spec.version               = "1.0.0"
  spec.summary               = "Fiserv QR SDK"
  spec.homepage              = "https://github.com"
  spec.license               = { :type => "MIT", :file => "LICENSE" }
  spec.author                = { "Fiserv" => "developer@fiserv.com" }
  spec.platform              = :ios, "12.0"
  spec.source                = { :path => "." }
  spec.vendored_frameworks   = "fiserv-qr-sdk.xcframework"
  spec.ios.deployment_target = "12.0"
end`;

        writeFileSync(podspecPath, podspecContent);

        // Remove any existing fiserv-qr-sdk entries to avoid duplicates
        const podRegex = new RegExp(
          `\\s*pod\\s+['"]FiservSDK['"][^\\n]*\\n?`,
          "g"
        );
        podfileContent = podfileContent.replace(podRegex, "");

        // Add the pod entry using the local podspec
        if (!podfileContent.includes(`pod 'FiservSDK'`)) {
          const targetMatch = podfileContent.match(
            /target\s+['"]([^'"]+)['"]\s+do/
          );
          if (targetMatch) {
            const targetLine = targetMatch[0];
            podfileContent = podfileContent.replace(
              targetLine,
              `${targetLine}
  pod 'FiservSDK', :path => './FiservSDK.podspec'`
            );

            writeFileSync(podfilePath, podfileContent);
            logSuccess("Updated Podfile with Fiserv SDK configuration");
          } else {
            logError("Could not find target in Podfile to add pod dependency");
          }
        }
      } catch (error) {
        logError(
          `Failed to configure iOS: ${error instanceof Error ? error.message : "Unknown error"}`
        );
        logError("Podfile was not modified due to configuration errors");
      }

      return config;
    },
  ]);
};

const withFiservSDKAndroid: ConfigPlugin<FiservSDKPluginProps> = (
  config,
  props
) => {
  return withDangerousMod(config, [
    "android",
    async (config) => {
      const androidProjectPath = config.modRequest.platformProjectRoot;
      const targetAarName = CONSISTENT_ANDROID_AAR;

      // No se necesita esto ya que lo hace directamente el script de postinstall (android-native-scripts.js)
      // Copy AAR file to the Android project
      /*const libsPath = join(androidProjectPath, "app/libs");
      let fileCopied = false;

      try {
        // Ensure libs directory exists
        if (!existsSync(libsPath)) {
          mkdirSync(libsPath, { recursive: true });
        }

        const aarPath = join(libsPath, targetAarName);

        // Use hardcoded path from WalletSDKRN/android/libs/
        const sourceLibsPath = getAndroidLibsPath();

        // Look for any .aar file in the android/libs directory
        let sourceAarPath: string | null = null;

        if (existsSync(sourceLibsPath)) {
          const files = readdirSync(sourceLibsPath);
          const aarFile = files.find((file) => file.endsWith(".aar"));

          if (aarFile) {
            sourceAarPath = join(sourceLibsPath, aarFile);
            logSuccess(`Found Android AAR: ${aarFile}`);
          }
        }

        if (!sourceAarPath || !existsSync(sourceAarPath)) {
          logError(`Android AAR not found in: ${sourceLibsPath}`);
          logError(
            "Expected to find a .aar file in WalletSDKRN/android/app/libs/"
          );
          logError("Could not update build.gradle because AAR copy failed");
          return config;
        }

        // Copy the AAR with consistent naming
        if (!existsSync(aarPath)) {
          copyFileSync(sourceAarPath, aarPath);
          fileCopied = true;
          logSuccess(
            `Android AAR copied from WalletSDKRN/android/app/libs/ → ${targetAarName}`
          );
        } else {
          logWarning(`Android AAR already exists: ${targetAarName}`);
        }

        // Only modify build.gradle if we successfully copied the file or it already exists
        const buildGradlePath = join(androidProjectPath, "app/build.gradle");
        if (!existsSync(buildGradlePath)) {
          logError("build.gradle not found, skipping Android configuration");
          return config;
        }

        let buildGradleContent = readFileSync(buildGradlePath, "utf-8");

        // Remove any existing fiserv-qr-sdk entries to avoid duplicates
        const implementationRegex =
          /\s*implementation\s+files\(['"]libs\/fiserv-qr-sdk\.aar['"]\)\s*\n?/g;
        buildGradleContent = buildGradleContent.replace(
          implementationRegex,
          ""
        );

        // Also remove old version-specific entries that might cause conflicts
        const oldVersionRegex =
          /\s*implementation\s+files\(['"]libs\/waas-sdk-android-[^'"]*\.aar['"]\)\s*\n?/g;
        buildGradleContent = buildGradleContent.replace(oldVersionRegex, "");

        // Add the implementation for the AAR
        if (
          !buildGradleContent.includes(
            `implementation files('libs/${targetAarName}')`
          )
        ) {
          const dependenciesMatch =
            buildGradleContent.match(/dependencies\s*\{/);
          if (dependenciesMatch) {
            buildGradleContent = buildGradleContent.replace(
              "dependencies {",
              `dependencies {
    implementation files('libs/${targetAarName}')`
            );

            writeFileSync(buildGradlePath, buildGradleContent);
            logSuccess("Updated build.gradle with Fiserv SDK configuration");
          } else {
            logError("Could not find dependencies block in build.gradle");
          }
        }

        // Fix AndroidManifest.xml to resolve allowBackup conflict
        const manifestPath = join(
          androidProjectPath,
          "app/src/main/AndroidManifest.xml"
        );
        if (existsSync(manifestPath)) {
          logSuccess(
            "Fixing AndroidManifest.xml allowBackup conflict with Fiserv SDK"
          );
          let manifestContent = readFileSync(manifestPath, "utf-8");

          // Check if tools namespace is already declared
          if (
            !manifestContent.includes(
              'xmlns:tools="http://schemas.android.com/tools"'
            )
          ) {
            // Add tools namespace to the manifest root element
            manifestContent = manifestContent.replace(
              /<manifest([^>]*)>/,
              '<manifest$1\n  xmlns:tools="http://schemas.android.com/tools">'
            );
          }

          // Check if tools:replace is already present for allowBackup
          if (
            !manifestContent.includes('tools:replace="android:allowBackup"')
          ) {
            // Add tools:replace attribute to the application element
            manifestContent = manifestContent.replace(
              /<application([^>]*?)>/,
              (match, attributes) => {
                // Check if allowBackup is already set
                if (attributes.includes("android:allowBackup")) {
                  // Add tools:replace to existing allowBackup
                  return `<application${attributes}\n    tools:replace="android:allowBackup">`;
                } else {
                  // Add both allowBackup and tools:replace
                  return `<application${attributes}\n    android:allowBackup="true"\n    tools:replace="android:allowBackup">`;
                }
              }
            );
          }

          writeFileSync(manifestPath, manifestContent);
          logSuccess("Updated AndroidManifest.xml to fix allowBackup conflict");
        } else {
          logWarning(
            "AndroidManifest.xml not found, skipping manifest merger fix"
          );
        }
      } catch (error) {
        logError(
          `Failed to configure Android: ${error instanceof Error ? error.message : "Unknown error"}`
        );
        logError("build.gradle was not modified due to configuration errors");
      }*/

      return config;
    },
  ]);
};

export default withFiservSDK;
