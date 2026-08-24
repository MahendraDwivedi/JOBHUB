// package com.JobHub.JobHub.config;

// import org.springframework.beans.factory.annotation.Value;
// import org.springframework.context.annotation.Configuration;
// import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
// import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

// @Configuration
// public class WebConfig implements WebMvcConfigurer {

//     @Value("${file.upload-dir}")
//     private String uploadDir;

//     @Override
//     public void addResourceHandlers(ResourceHandlerRegistry registry) {
//         // Serve uploaded files from the uploads directory
//         registry.addResourceHandler("/uploads/**")
//                 .addResourceLocations("file:" + uploadDir + "/");
        
//         // Also handle absolute path
//         registry.addResourceHandler("/uploads/**")
//                 .addResourceLocations("file:./uploads/");
//     }
// }

package com.JobHub.JobHub.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.io.File;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Value("${file.upload-dir}")
    private String uploadDir;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Get absolute path for the uploads directory
        String absolutePath = new File(uploadDir).getAbsolutePath();
        
        // Register both relative and absolute paths
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations("file:" + absolutePath + "/")
                .addResourceLocations("file:" + uploadDir + "/")
                .addResourceLocations("classpath:/uploads/");
        
        System.out.println("Upload directory absolute path: " + absolutePath);
        System.out.println("Resource handler registered for /uploads/**");
    }
}